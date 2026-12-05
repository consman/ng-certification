import { Component, effect, EventEmitter, inject, input, model, Output, signal, WritableSignal } from '@angular/core';

import { Weather } from '../weather';
import { RouterModule } from '@angular/router';
import { Daum, Lokation, SearchResponse } from '../funTypes';
import { initialLokation } from '../refData';
import { DatePipe} from '@angular/common';

@Component({
  imports: [RouterModule,DatePipe],
  selector: 'app-location',
  styleUrl: '../app.css',
  templateUrl: './location.html',
})
export class Location {

  weatherService = inject(Weather);

  lokationSig = input<Lokation | undefined>(initialLokation); 
  
  @Output()
  onDelete = new EventEmitter<string>();  
  @Output()
  onHeadedtoFiveDay = new EventEmitter<string>();

  targetDaum: Daum | undefined;
  targetDate: Date | undefined;

    constructor(){
     effect (()=>{
      const lok = this.lokationSig();
      if(lok && lok.oneCallResponse.data[0]){
        this.targetDaum = lok.oneCallResponse.data[0];
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const targetTimestampMs = lok.oneCallResponse.data[0].dt * 1000; 
        if (targetTimestampMs < startOfToday.getTime()){          
          this.targetDaum = lok.oneCallResponse.data[1];
        }
        this.targetDate = new Date(this.targetDaum.dt *1000);
      }
     });
    }


  handleClose(): void {  
    const lokation = this.lokationSig();
    if (!lokation) {
      //this.weatherService.removeOneCallResponse(lokation);    
      console.warn('Location Component handleClose - Strange! the lokation is not available when trying to remove it! ')
    }
     this.onDelete.emit(lokation?.jeocode.zip);
  }

  handleHeadedtoFiveDay():void{
    //console.log('location component handleHeadedtoFiveDay running..');
    this.onHeadedtoFiveDay.emit('junk');    
  }

  spacesToDashes(locationNameWithSpaces: string): string {
    let result = '';
    result = locationNameWithSpaces.replace(' ', '-');
    return result;
  }
  
  
}
