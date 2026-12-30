import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
export interface Employee {id:number; name:string; email?:string}
export interface Client {id:number; name:string; billingAddress?:string}
export interface Project {id:number; name:string}
export interface Assignment {id:number; hourlyRate:number; overtimeMultiplier:number}
export interface Timesheet {id:number; periodStart:string; periodEnd:string; status:string; rawOcrText?:string; screenshotPath?:string}
export interface Entry {id:number; workDate:string; regularHours:number; overtimeHours:number}
export interface Invoice {id:number; invoiceNumber:string; invoiceDate:string; dueDate:string; subtotal:number; status:string}
@Injectable({providedIn:'root'}) export class ApiService {
 private http=inject(HttpClient); private root='/api';
 employee(name:string,email:string):Observable<Employee>{return this.http.post<Employee>(this.root+'/employees',{name,email});}
 client(name:string,billingAddress:string):Observable<Client>{return this.http.post<Client>(this.root+'/clients',{name,billingAddress});}
 project(clientId:number,name:string):Observable<Project>{return this.http.post<Project>(this.root+'/projects',{clientId,name});}
 assignment(employeeId:number,projectId:number,hourlyRate:number,overtimeMultiplier:number):Observable<Assignment>{return this.http.post<Assignment>(this.root+'/assignments',{employeeId,projectId,hourlyRate,overtimeMultiplier});}
 createTimesheet(assignmentId:number,periodStart:string,periodEnd:string):Observable<Timesheet>{return this.http.post<Timesheet>(this.root+'/timesheets',{assignmentId,periodStart,periodEnd});}
 getTimesheet(id:number):Observable<Timesheet>{return this.http.get<Timesheet>(this.root+'/timesheets/'+id);}
 entries(id:number):Observable<Entry[]>{return this.http.get<Entry[]>(this.root+'/timesheets/'+id+'/entries');}
 addEntry(id:number,workDate:string,regularHours:number,overtimeHours:number):Observable<Entry>{return this.http.post<Entry>(this.root+'/timesheets/'+id+'/entries',{workDate,regularHours,overtimeHours});}
 upload(id:number,file:File):Observable<Timesheet>{const form=new FormData();form.append('file',file);return this.http.post<Timesheet>(this.root+'/timesheets/'+id+'/upload',form);}
 review(id:number):Observable<Timesheet>{return this.http.post<Timesheet>(this.root+'/timesheets/'+id+'/review',{});}
 approve(id:number):Observable<Timesheet>{return this.http.post<Timesheet>(this.root+'/timesheets/'+id+'/approve',{});}
 invoice(id:number):Observable<Invoice>{return this.http.post<Invoice>(this.root+'/invoices/generate/'+id,{});}
 download(id:number):Observable<Blob>{return this.http.get(this.root+'/invoices/'+id+'/download',{responseType:'blob'});}
}
