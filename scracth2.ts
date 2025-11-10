import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { NgModule } from '@angular/core';
import { fail } from 'assert';
@Component({
  selector: 'app-scracth2',
  imports: [CommonModule],
  templateUrl: './scracth2.html',
  styleUrl: './scracth2.css'
})
export class Scracth2 {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;
  private isDrawing = false;
  private scratchedPixels = 0;
  private totalPixels = 0;
  public scratchThreshold = 60;


  scratchedPercentage = 0;
  status = 'Scratch to find 3 matching numbers!';
  statusColor = '#ff9800';
  gamecount=0;
  numbers: number[] = [];
  revealedNumbers: boolean[] = Array(9).fill(false);
  gameCompleted = false;
  winnum= this.gamewin()
  constructor(private cdr: ChangeDetectorRef, private toaster:ToastrService) {
    // this.resetScratchCard()
  }
  gamewin(){
    const num=Math.floor((Math.random()*5))
    console.log("number",num)
    return num
  }
  ngAfterViewInit() {
    this.generateNumbers();
        setTimeout(() => {
      this.initScratchCard();
    }, 100);

  }
  winpercentages=false
  winpercentage(){
    this.winpercentages=!this.winpercentages
  }
  ramdom(){
      const test=Math.floor((Math.random() * 4 + 1) * 10) / 10;
    return test
  }
  private generateNumbers() {
    // Generate 3 pairs of matching numbers (6 numbers)
    const pairs: number[] = [];
    for (let i = 0; i < 3; i++) {
      const num = Math.floor((Math.random() * 4 + 1) * 10) / 10;
      pairs.push(num, num); // Add the number twice to create a pair
    }
    
    // Add 3 random numbers
    for (let i = 0; i < 3; i++) {
      const temp3num=Math.floor((Math.random() * 4 + 1) * 10) / 10;
    //   pairs.forEach((x:any)=>{
    //   if(x!==temp3num && this.gamecount>3){

    //   }
    // })
    if (pairs.includes(temp3num)) {
      console.log("condi 1")
      if(this.fails>1){
        pairs.push(temp3num)
        this.fails=0
        return
      }
      else if (this.wins>0){
        this.wins=0;
        for(let i=0;i<1;){
          console.log("no win")
          let test =this.ramdom()
          if(pairs.includes(test)){

          }
          else{
            i++;
            pairs.push(test)
          }
        }
      }
      else {
      pairs.push(Math.floor((Math.random() * 4 + 1) * 10) / 10);
      console.log("Value already exists:", temp3num);
      console.log("pairs",pairs)        
      }

    } else {
      console.log("condi 2")
      if(this.fails>1){
        this.fails=0
        pairs.push(pairs[0])
      }
      else {
          pairs.push(temp3num)
        console.log("Value does not exist, you can add it.");

      }
    }
      
    }

    // Shuffle the array
    this.numbers = this.shuffleArray(pairs);
    console.log("numbers",this.numbers)
        this.cdr.markForCheck();
  }

  private shuffleArray(array: any[]): any[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;

  }

  private initScratchCard() {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    

    // Set size
    const container = canvas.parentElement;
    
    if (container ) {
      console.log('rafe',container)
      canvas.width = container.offsetWidth;
      canvas.height = container.offsetHeight;
          this.ctx.fillStyle = 'rgba(100, 100, 100, 0.9)';
    this.ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add text
    this.ctx.font = 'bold 24px Arial';
    this.ctx.fillStyle = 'white';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('Scratch to Reveal Numbers', canvas.width / 2, canvas.height / 2);

    // Calculate total pixels
    this.totalPixels = canvas.width * canvas.height;
    this.scratchedPixels = 0;
    }

    // Fill with gray cover

  }

  @HostListener('mousedown', ['$event'])
  startScratch(event: MouseEvent) {
    this.isDrawing = true;
    this.scratch(event);

  }

  @HostListener('mousemove', ['$event'])
  moveScratch(event: MouseEvent) {
    if (!this.isDrawing) return;
    this.scratch(event);
  }

  @HostListener('mouseup')
  @HostListener('mouseleave')
  stopScratch() {
    this.isDrawing = false;
    this.checkGameStatus();
  }

  @HostListener('touchstart', ['$event'])
  onTouchStart(event: TouchEvent) {
    this.isDrawing = true;
    this.scratch(event);
    event.preventDefault();
  }

  @HostListener('touchmove', ['$event'])
  onTouchMove(event: TouchEvent) {
    if (!this.isDrawing) return;
    this.scratch(event);
  }

  @HostListener('touchend')
  onTouchEnd() {
    this.isDrawing = false;
    this.checkGameStatus();
  }

  private scratch(event: any) {
    if (this.gameCompleted) return;
    
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    let x: number, y: number;

    if (event instanceof MouseEvent) {
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
    } else {
      x = event.touches[0].clientX - rect.left;
      y = event.touches[0].clientY - rect.top;
    }

    // Erase a circle at pointer position
    this.ctx.globalCompositeOperation = 'destination-out';
    this.ctx.beginPath();
    this.ctx.arc(x, y, 20, 0, Math.PI * 2);
    this.ctx.fill();

    // Update scratched percentage and reveal numbers
    this.updateScratchedPixels();
    this.revealNumbersAtPosition(x, y);
  }

  private revealNumbersAtPosition(x: number, y: number) {
  const canvas = this.canvasRef.nativeElement;
  const cellWidth = canvas.width / 3;
  const cellHeight = canvas.height / 3;
  
  // Determine which cell was scratched
  const col = Math.floor(x / cellWidth);
  const row = Math.floor(y / cellHeight);
  const index = row * 3 + col;
  
  // Calculate the center of the cell
  const cellCenterX = col * cellWidth + cellWidth / 2;
  const cellCenterY = row * cellHeight + cellHeight / 2;
  
  // Calculate distance from scratch point to cell center
  const distance = Math.sqrt(Math.pow(x - cellCenterX, 2) + Math.pow(y - cellCenterY, 2));
  
  // Only reveal if cursor is close to the center (within 30% of cell size)
  const revealThreshold = Math.min(cellWidth, cellHeight) * 0.3;
  
  if (index >= 0 && index < 9 && !this.revealedNumbers[index] && distance <= revealThreshold) {
    this.revealedNumbers[index] = true;
    this.cdr.detectChanges(); // Update the view
    let test= this.revealedNumbers.every(value=>value===true)
    console.log('test',test)
    if(test){
      this.revealAll()
    }
  }
}

  private updateScratchedPixels() {

    this.scratchedPixels += 80;
    if (this.scratchedPixels > this.totalPixels) {
      this.scratchedPixels = this.totalPixels;
    }
    
    this.scratchedPercentage = Math.min(100, Math.floor((this.scratchedPixels / this.totalPixels) * 100));
  }

  fails=0;
  wins=0;
  private checkGameStatus() {
    if (this.gameCompleted) return;
    
    // Count occurrences of each number
    const numberCount: {[key: number]: number} = {};
    let maxCount = 0;
    
    for (let i = 0; i < 9; i++) {
      if (this.revealedNumbers[i]) {
        const num = this.numbers[i];
        numberCount[num] = (numberCount[num] || 0) + 1;
        if (numberCount[num] > maxCount) {
          maxCount = numberCount[num];
        }
      }
    }
    
    // Check if player has won
    if (maxCount >= 3) {
      this.gameCompleted = true;
      this.status = 'You Win! Found 3 matching numbers!';
      this.wins++;
      this.scratchedPercentage = 100;
      this.statusColor = '#4caf50';
    } else if (this.scratchedPercentage >= this.scratchThreshold) {
      this.gameCompleted = true;
          const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.scratchedPixels = this.totalPixels;
    this.scratchedPercentage = 100;
    this.revealedNumbers = Array(9).fill(true);
    this.checkGameStatus();
      this.status = 'Game Over! Try again.';
      this.fails++;
      console.log("fails",this.fails)
      this.statusColor = '#f44336';
    }
  }

  resetScratchCard() {
    this.generateNumbers();
    this.revealedNumbers = Array(9).fill(false);
    this.gameCompleted = false;
    this.scratchedPercentage = 0;
    this.status = 'Scratch to find 3 matching numbers!';
    this.statusColor = '#ff9800';
    this.initScratchCard();
  }

  revealAll() {
    if (this.gameCompleted) return;
    this.gamecount++;
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.scratchedPixels = this.totalPixels;
    this.scratchedPercentage = 100;
    this.revealedNumbers = Array(9).fill(true);
    this.checkGameStatus();
  }

  @HostListener('window:resize')
  onResize() {
    this.initScratchCard();
  }
}
