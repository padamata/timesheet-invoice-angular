import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiService, Timesheet, Entry, Invoice } from './api.service';
@Component({selector:'app-root',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./app.component.html'})
export class AppComponent {
 api=inject(ApiService); tab='setup'; busy=false; message=''; error='';
 employeeName=''; employeeEmail=''; employeeId?:number;
 clientName=''; billingAddress=''; clientId?:number;
 projectName=''; projectId?:number;
 rate=50; overtimeMultiplier=1.5; assignmentId?:number;
 start=''; end=''; timesheetId?:number; sheet?:Timesheet; entries:Entry[]=[];
 entryDate=''; regular=8; overtime=0; file?:File; imagePreview=''; invoice?:Invoice;
 lookupId?:number; downloadId?:number;
 get totalRegular(){return this.entries.reduce((s,e)=>s+Number(e.regularHours),0);}
 get totalOvertime(){return this.entries.reduce((s,e)=>s+Number(e.overtimeHours),0);}
 get estimate(){return this.totalRegular*this.rate+this.totalOvertime*this.rate*this.overtimeMultiplier;}
 run<T>(request:import('rxjs').Observable<T>,success:(value:T)=>void){this.busy=true;this.error='';this.message='';request.subscribe({next:v=>{this.busy=false;success(v);},error:(e:HttpErrorResponse)=>{this.busy=false;this.error=typeof e.error?.error==='string'?e.error.error:(e.message||'Request failed');}});}
 createEmployee(){if(!this.employeeName.trim())return this.fail('Employee name is required');this.run(this.api.employee(this.employeeName,this.employeeEmail),v=>{this.employeeId=v.id;this.message='Contractor created (#'+v.id+')';});}
 createClient(){if(!this.clientName.trim())return this.fail('Client name is required');this.run(this.api.client(this.clientName,this.billingAddress),v=>{this.clientId=v.id;this.message='Client created (#'+v.id+')';});}
 createProject(){if(!this.clientId||!this.projectName.trim())return this.fail('Create client and enter project name');this.run(this.api.project(this.clientId,this.projectName),v=>{this.projectId=v.id;this.message='Project created (#'+v.id+')';});}
 createAssignment(){if(!this.employeeId||!this.projectId||this.rate<0||this.overtimeMultiplier<0)return this.fail('Create contractor/project and enter valid rates');this.run(this.api.assignment(this.employeeId,this.projectId,this.rate,this.overtimeMultiplier),v=>{this.assignmentId=v.id;this.message='Assignment created (#'+v.id+')';this.tab='timesheet';});}
 createTimesheet(){if(!this.assignmentId||!this.start||!this.end||this.start>this.end)return this.fail('Enter a valid assignment and date range');this.run(this.api.createTimesheet(this.assignmentId,this.start,this.end),v=>{this.sheet=v;this.timesheetId=v.id;this.entries=[];this.invoice=undefined;this.message='Timesheet #'+v.id+' created';});}
 openTimesheet(){if(!this.lookupId||this.lookupId<1)return this.fail('Enter a timesheet ID');this.run(this.api.getTimesheet(this.lookupId),v=>{this.sheet=v;this.timesheetId=v.id;this.start=v.periodStart;this.end=v.periodEnd;this.refreshEntries();this.tab='timesheet';});}
 refreshEntries(){if(!this.timesheetId)return;this.api.entries(this.timesheetId).subscribe({next:v=>this.entries=v,error:()=>this.error='Could not load entries'});}
 selectFile(event:Event){const input=event.target as HTMLInputElement;const f=input.files?.[0];if(!f)return;if(!['image/png','image/jpeg'].includes(f.type)||f.size>10000000)return this.fail('Choose PNG/JPEG under 10 MB');this.file=f;this.imagePreview=URL.createObjectURL(f);}
 upload(){if(!this.timesheetId||!this.file)return this.fail('Create timesheet and choose screenshot');this.run(this.api.upload(this.timesheetId,this.file),v=>{this.sheet=v;this.message='Screenshot uploaded. Check OCR text and manually enter verified hours.';});}
 addEntry(){if(!this.timesheetId||!this.entryDate||this.entryDate<this.start||this.entryDate>this.end||this.regular<0||this.overtime<0)return this.fail('Enter a date in the billing period and nonnegative hours');this.run(this.api.addEntry(this.timesheetId,this.entryDate,this.regular,this.overtime),()=>{this.message='Entry added';this.refreshEntries();});}
 review(){if(!this.timesheetId)return;this.run(this.api.review(this.timesheetId),v=>{this.sheet=v;this.message='Marked reviewed';});}
 approve(){if(!this.timesheetId)return;this.run(this.api.approve(this.timesheetId),v=>{this.sheet=v;this.message='Timesheet approved';this.tab='invoice';});}
 generate(){if(!this.timesheetId)return this.fail('Select a timesheet');this.run(this.api.invoice(this.timesheetId),v=>{this.invoice=v;this.downloadId=v.id;this.message='Invoice generated';});}
 download(){const id=this.downloadId||this.invoice?.id;if(!id)return this.fail('Enter invoice ID');this.run(this.api.download(id),blob=>{const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='invoice-'+id+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);this.message='PDF downloaded';});}
 fail(s:string){this.error=s;this.message='';}
}
