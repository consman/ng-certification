import {  Component,effect,inject, Signal, signal, WritableSignal} from '@angular/core';

import { ActivatedRoute, Router } from '@angular/router';
import { Weather } from '../weather';
import { DatePipe} from '@angular/common';
import { OneCallResponse, Lokation, Jeocode } from '../funTypes';
import { initialGeoCode, initialOneCallResponse } from '../refData';

@Component({
  imports: [DatePipe],
  selector: 'app-fivedayforecast',
  styleUrl: '../app.css',
  templateUrl: './fivedayforecast.html',
})
export class Fivedayforecast {

  weatherService = inject(Weather);

  zipParam: string | null;

  oneCallResponse: WritableSignal<OneCallResponse | undefined> = signal(initialOneCallResponse);
  jeo :Jeocode = initialGeoCode;
  localBcorsSig:WritableSignal<WritableSignal<Lokation | undefined>[]> = signal(new Array<WritableSignal<Lokation>>);
  //discardFirst = false;

  
  constructor(route: ActivatedRoute, private router: Router){ 
    this.zipParam = route.snapshot.paramMap.get('zipcode');
    this.getDataFromZipParam(this.zipParam);  
    /*
    effect (()=>{ //987
      console.log('in effect 987');
      const ocr = this.oneCallResponse();
      if(ocr && ocr.data.length > 0 ){

        console.log('in effect 987 in if stmt');
        //this.targetDaum = lok.oneCallResponse.data[0];
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const targetTimestampMs = ocr.data[0].dt * 1000; 
        if (targetTimestampMs < startOfToday.getTime()){          
          this.discardFirst = true;
          console.log('need to discard first entry! ');
        }
        else{
          console.log('keeping discard first as false. ');
        }
        //this.targetDate = new Date(this.targetDaum.dt *1000);
      }
     });
     */
  }

  getDataFromZipParam(zp: string | null): void{

    if ( null != zp && zp !== '' && zp.length > 0) {
      const parts = zp.split('+');
      if ( null != parts && parts.length === 4){
        // this.location = new LocationImpl();
        this.jeo.zip = parts[0];
        this.jeo.name = this.dashesToSpaces((parts[1]));
        this.jeo.lat = parseFloat(parts[2]);
        this.jeo.lon = parseFloat(parts[3]);

      }
      else{
        console.error('Something is wrong! not enough parts! Only ' + parts.length );
      }
    }
  }

  navigateBackToMain(): void {
    this.weatherService.backFromFiveDay.set(true);
    this.router.navigate(['/']);
  }

  convertEpocToDayofWeek(epoc: number ): Date{
    const date = new Date(epoc * 1000);
    return date;
  }

  dashesToSpaces(locationNameWithDashes: string): string {
    let result = '';
    result = result = locationNameWithDashes.replace('-', ' ');
    return result;
  }

  getDiscardFirst(ocr:OneCallResponse):boolean{
    let result =false;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const targetTimestampMs = ocr.data[0].dt * 1000; 
    if (targetTimestampMs < startOfToday.getTime()){   
      result = true;
    }
    console.log('discard first = ' + result);
    return result;
  }

}
