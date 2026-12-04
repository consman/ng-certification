import { afterNextRender, Component,  computed,  effect,  ElementRef, inject, Signal, signal, viewChild, WritableSignal } from '@angular/core';

import { Location } from '../location/location';
import { FormsModule } from '@angular/forms';
import { Weather } from '../weather';
import { Lokation, SearchResponse } from '../funTypes';

const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  timeZoneName: 'short', // Use 'long' for "Pacific Standard Time"
});

@Component({
  imports: [FormsModule,Location],//, AsyncPipe],
  selector: 'app-search',
  styleUrl: './search.css',
  templateUrl: './search.html',
})

export class Search {
  

    weatherService = inject(Weather);
    newZip!: string;
    funcSig = signal('');
    tempZip!:string;

    lastSearchResponseSig:WritableSignal<SearchResponse | undefined> = signal(undefined);
    searchResponseSigsSig:WritableSignal<WritableSignal<SearchResponse | undefined> [] | undefined> = signal(new Array<WritableSignal<SearchResponse| undefined>>);
    searchResponseFromService: Signal<SearchResponse | undefined> = signal(undefined);

    myInput = viewChild<ElementRef<HTMLInputElement>>('zipCodeEntry');
    zipSig: WritableSignal<String | undefined> = signal(undefined);

  constructor(){
    afterNextRender( ()=> {
      if(this.weatherService.backFromFiveDay()){ 
        //console.log('Search constructor - back from five-day...');
        this.searchResponseSigsSig = this.weatherService.getSearchResponseSigsSigForFiveDay();
        this.weatherService.backFromFiveDay.set(false);
      }
      else{
        this.loadLocationsFromLocalStorage();
      }
    });

    effect(() =>{ //009           
          const searchResponseSig = this.weatherService.getSearchResponse; //this.searchResponseFromService ; // this.getSearchResponsFromService();
          const searchResponse = searchResponseSig();
          if(searchResponse && searchResponse.lokation && searchResponse.lokation.jeocode 
            && searchResponse.lokation.jeocode.zip && searchResponse.lokation.jeocode.zip.length ==5 && searchResponse.lokation.oneCallResponse.lat){
              //console.log(' - - - - - - eff 009 and the geo.name = '+searchResponse.lokation.jeocode.name + ' searchResponse.lokation.oneCallResponse.lat = ' + searchResponse.lokation.oneCallResponse.lat);
              this.lastSearchResponseSig.set(searchResponse);
              //console.log('- - - eff 009 set  '+searchResponse.lokation.jeocode.zip + ' to the lastResponse');
              const func = this.funcSig();
              if (func == 'search'){
                localStorage.setItem('storedZipCode' + (searchResponse.lokation.jeocode.zip), searchResponse.lokation.jeocode.zip);
                //console.log('- - - eff 009 saved  '+searchResponse.lokation.jeocode.zip + ' to local storage');
              }
              this.newZip ='';
          }
      });      
  }

    handleSaved():void{
      const searchResponse = this.lastSearchResponseSig();
      let found = false;
      if(searchResponse){
        //console.log(' inside handleSaved A for ziip = '+ziip);
        //console.log('handleSaved F and BEFORE the number of entries in this.searchResponseSigsSig = ' + this.searchResponseSigsSig()?.length);    
        if(this.alreadyInTheList(searchResponse.lokation.jeocode.zip)){
          found = true;
        }
        if(!found) {
          this.searchResponseSigsSig.update(arr => [...(arr || []), signal(searchResponse)]);
          //console.log('inside handleSaved C this.searchResponseSigsSig()?.length = ' + this.searchResponseSigsSig()?.length +' for ziip = '+ziip);
          this.lastSearchResponseSig.set(undefined);
          this.searchResponseFromService = signal(undefined);
        }        
        else {
          //console.log('warning -- handleSaved already in big array.. for ziip = '+ziip);
        }
      }
      else{
        //console.log(' inside handleSaved D - searchResponse is undefined for ziip = '+ziip);
      }
      //console.log('handleSaved G and AFTER the number of entries in this.searchResponseSigsSig = ' + this.searchResponseSigsSig()?.length);    
    }

  search(): void{ 
    this.handleSaved();
    this.funcSig.set('search');
      this.addNewLocation(this.newZip);    
      this.tempZip = this.newZip;           
  }

  alreadyInTheList(zip:string):boolean{
    let result = false;
        const searchResponseSigs = this.searchResponseSigsSig();
        if(searchResponseSigs && searchResponseSigs.length > 0) {
          //console.log(' inside handleSaved B for ziip = '+ziip);
          searchResponseSigs.forEach(srSig => {
            const sr = srSig();
            if(sr && sr.lokation.jeocode.zip == zip ){
              result = true;              
            }
          });
          //console.log('handleSaved finished '+searchResponse.lokation.jeocode.zip+' and the number of entries in this.searchResponseSigsSig = ' + this.searchResponseSigsSig()?.length);    
        }
    return result;
  }

  addNewLocation(zip: string): void {
    //console.log('addNewLocation going for addNewLocation for zip: ' + zip+ ' ...');
      if (this.validateZip(zip)) {
        if(!this.alreadyInTheList(zip) && this.lastSearchResponseSig()?.lokation.jeocode.zip !== zip){
          //this.zipSig.set(zip); //: WritableSignal<String | undefined> = signal(zip);
          //this.searchResponseSig = this.weatherService.getLokationByZipSig(zipSig);     
          this.weatherService.setZzipSig(zip);
          let inProgressJeoCodeFromService = this.weatherService.getJeoCode();// getJeoCodeByUnKnownZipSig(this.zipSig);   
                  
          this.weatherService.getOneCallResponseByJeo();   
          this.searchResponseFromService = this.getSearchResponsFromService()   ;
        }     
        else{
          alert('The zip code of '+zip+' is already in the list. ');
        }
      }
      else {
        console.error('ERROR! ' + zip + ' zip is not valid');
        alert('zip ' + zip + ' is not valid. It needs to be 5 numbers only.');        
      }
  }

  getSearchResponsFromService(): Signal<SearchResponse | undefined>{
    let result: Signal<SearchResponse | undefined> = signal(undefined);
    if(this.newZip != undefined && this.newZip.length == 5){
      this.searchResponseFromService = this.weatherService.getSearchResponse;
      result = this.searchResponseFromService;
    }
    return result;
  }

  handleHeadedtoFiveDay(foo:string):void{
    //console.log("search running handleHeadedtoFiveDay");
    this.handleSaved();
    this.weatherService.setSearchResponseSigsSigForFiveDay(this.searchResponseSigsSig);
  }

  removeLocation(zip:string):void{  
    this.handleSaved();
    let targetSr = this.lastSearchResponseSig();
    if (targetSr && targetSr.lokation.jeocode.zip == zip){
      //console.log('removeLocation A - the location, '+zip+ ', is the last response  ');
      this.lastSearchResponseSig.set(undefined);
      this.searchResponseFromService = signal(undefined);
      localStorage.removeItem('storedZipCode'+zip);
    }
    const sigs = this.searchResponseSigsSig();
    //console.log('removeLocation - sigs?.length BEFORE = ' +sigs?.length);
    //let targetSrSig: Signal<SearchResponse | undefined> = signal(undefined);
    this.searchResponseSigsSig.update(srSigs => [...(srSigs ?? []).filter(srSig => srSig()?.lokation.jeocode.zip !== zip)]);
    localStorage.removeItem('storedZipCode'+zip);

    const sigsB = this.searchResponseSigsSig();
    //console.log('removeLocation - sigsB?.length AFTER = ' +sigsB?.length);
    this.searchResponseFromService = signal(undefined);    
  }

  validateZip(unVaidatedZip: string): boolean {
    let result = false;
    result = /(^\d{5}$)|(^\d{5}-\d{4}$)/.test(unVaidatedZip);
    return result;
  }

    findIndexByZip(bcors: (Lokation | undefined)[],zip:String): number{
    //console.log(' findIndexByZip checking to see if '+zip+' is already in the array...');
    let result = -1;
    let ind = 0;
    bcors.forEach(bcor => { 

      if( zip == bcor?.jeocode.zip){
        result = ind;
      }
      ind++;
    });
    //console.log(' -- findIndexByZip index = ' + result);
    return result;
  }

  loadLocationsFromLocalStorage(): void {

    this.funcSig.set('localStorage');
    let delay = 100;
    let ind = 1;
    //console.log(' Starting to get the weather for the items in local Storage');
    for (const localStorageKey in localStorage) {
      
        if (localStorageKey.startsWith('storedZipCode')){  
            const derivedZip =  localStorage.getItem(localStorageKey);             
            delay = delay +750;  
            ind = ind + 1;
                        
            if(derivedZip){
              
              setTimeout(()=>{         //TODO remember to deal with this!     
                //console.log('loadLocationsFromLocalStorage Going for addNewLocation for '+derivedZip + ' which is item number ' + ind + ' at '+ formatter.format(new Date()));     
                this.addNewLocation(derivedZip);  
                const searchResponse = this.weatherService.getSearchResponse();// this.lastSearchResponseSig();
                this.searchResponseSigsSig.update(arr => [...(arr || []), signal(searchResponse)]);
                //console.log('loadLocationsFromLocalStorage Added '+ derivedZip);
                /*
                if(searchResponse){
                  this.searchResponseSigsSig.update(arr => [...(arr || []), signal(searchResponse)]);
                  console.log('loadLocationsFromLocalStorage Added ' +searchResponse.lokation.jeocode.zip+ ' to the array and ind = ' + ++ind);
                }
                else{
                  console.log('loadLocationsFromLocalStorage - search Response is still undefined.');
                }*/

                this.handleSaved();
                
              },delay);  
            }
            else{
              //console.log('loadLocationsFromLocalStorage not handling '+ derivedZip+'' + ' locs = ' + this.searchResponseSigsSig + ' locs.length = '+ this.searchResponseSigsSig()?.length + ' ind = ' + ind);              
            }
        } 
    }
      

  }

}
