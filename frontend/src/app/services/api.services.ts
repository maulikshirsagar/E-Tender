import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Tender, Bid, Document, Contract, Notification,
  Feedback, User, AdminDashboard, UserDashboard,
  ContactMessage, AboutContent
} from '../models/models';

const BASE = 'http://localhost:8080/api';

// ---- Tender Service ----
@Injectable({ providedIn: 'root' })
export class TenderService {
  private url = `${BASE}/tenders`;
  constructor(private http: HttpClient) {}

  getAll():                     Observable<Tender[]>   { return this.http.get<Tender[]>(this.url); }
  getById(id: number):          Observable<Tender>     { return this.http.get<Tender>(`${this.url}/${id}`); }
  search(q: string):            Observable<Tender[]>   { return this.http.get<Tender[]>(`${this.url}/search`, { params: { q } }); }
  filter(params: any):          Observable<Tender[]>   { return this.http.get<Tender[]>(`${this.url}/filter`, { params }); }
  create(data: any):            Observable<Tender>     { return this.http.post<Tender>(this.url, data); }
  update(id: number, data: any):Observable<Tender>     { return this.http.put<Tender>(`${this.url}/${id}`, data); }
  delete(id: number):           Observable<string>     { return this.http.delete(`${this.url}/${id}`, { responseType: 'text' }); }
}

// ---- Bid Service ----
@Injectable({ providedIn: 'root' })
export class BidService {
  private url = `${BASE}/bids`;
  constructor(private http: HttpClient) {}

  getAll():                        Observable<Bid[]>  { return this.http.get<Bid[]>(this.url); }
  getById(id: number):             Observable<Bid>    { return this.http.get<Bid>(`${this.url}/${id}`); }
  getByTender(tenderId: number):   Observable<Bid[]>  { return this.http.get<Bid[]>(`${this.url}/tender/${tenderId}`); }
  submit(data: any):               Observable<Bid>    { return this.http.post<Bid>(this.url, data); }
  update(id: number, data: any):   Observable<Bid>    { return this.http.put<Bid>(`${this.url}/${id}`, data); }
  withdraw(id: number):            Observable<Bid>    { return this.http.put<Bid>(`${this.url}/${id}/withdraw`, {}); }
  evaluate(id: number, body: any): Observable<Bid>    { return this.http.put<Bid>(`${this.url}/${id}/evaluate`, body); }
}

// ---- Document Service ----
@Injectable({ providedIn: 'root' })
export class DocumentService {
  private url = `${BASE}/documents`;
  constructor(private http: HttpClient) {}

  getAll():                         Observable<Document[]>  { return this.http.get<Document[]>(this.url); }
  getByTender(tid: number):         Observable<Document[]>  { return this.http.get<Document[]>(`${this.url}/tender/${tid}`); }
  upload(formData: FormData):       Observable<any>         { return this.http.post(`${this.url}/upload`, formData); }
  verify(id: number, status: string): Observable<any>       { return this.http.put(`${this.url}/${id}/verify`, { status }); }
  delete(id: number):               Observable<string>      { return this.http.delete(`${this.url}/${id}`, { responseType: 'text' }); }
}

// ---- Contract Service ----
@Injectable({ providedIn: 'root' })
export class ContractService {
  private url = `${BASE}/contracts`;
  constructor(private http: HttpClient) {}

  getAll():                          Observable<Contract[]> { return this.http.get<Contract[]>(this.url); }
  getById(id: number):               Observable<Contract>   { return this.http.get<Contract>(`${this.url}/${id}`); }
  allot(tenderId: number, bidId: number): Observable<Contract> {
    return this.http.post<Contract>(this.url, { tenderId, bidId });
  }
  updateStatus(id: number, status: string): Observable<any> {
    return this.http.put(`${this.url}/${id}/status`, { status });
  }
}

// ---- Notification Service ----
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private url = `${BASE}/notifications`;
  constructor(private http: HttpClient) {}

  getAll():                        Observable<Notification[]> { return this.http.get<Notification[]>(this.url); }
  create(data: any):               Observable<Notification>   { return this.http.post<Notification>(this.url, data); }
  update(id: number, data: any):   Observable<Notification>   { return this.http.put<Notification>(`${this.url}/${id}`, data); }
  delete(id: number):              Observable<string>          { return this.http.delete(`${this.url}/${id}`, { responseType: 'text' }); }
}

// ---- Feedback Service ----
@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private url = `${BASE}/feedback`;
  constructor(private http: HttpClient) {}

  getAll():                      Observable<Feedback[]> { return this.http.get<Feedback[]>(this.url); }
  submit(data: any):             Observable<Feedback>   { return this.http.post<Feedback>(this.url, data); }
  delete(id: number):            Observable<string>     { return this.http.delete(`${this.url}/${id}`, { responseType: 'text' }); }
}

// ---- User Service ----
@Injectable({ providedIn: 'root' })
export class UserService {
  private url = `${BASE}/users`;
  constructor(private http: HttpClient) {}

  getAll():                      Observable<User[]>    { return this.http.get<User[]>(this.url); }
  getMe():                       Observable<User>      { return this.http.get<User>(`${this.url}/me`); }
  updateMe(data: any):           Observable<User>      { return this.http.put<User>(`${this.url}/me`, data); }
  changePassword(data: any):     Observable<string>    { return this.http.put(`${this.url}/me/password`, data, { responseType: 'text' }); }
  getById(id: number):           Observable<User>      { return this.http.get<User>(`${this.url}/${id}`); }
  updateStatus(id: number, status: string): Observable<User> {
    return this.http.put<User>(`${this.url}/${id}/status`, { status });
  }
}

// ---- Dashboard Service ----
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private url = `${BASE}/dashboard`;
  constructor(private http: HttpClient) {}

  getAdminDashboard(): Observable<AdminDashboard> { return this.http.get<AdminDashboard>(`${this.url}/admin`); }
  getUserDashboard():  Observable<UserDashboard>  { return this.http.get<UserDashboard>(`${this.url}/user`); }
}

// ---- Report Service ----
@Injectable({ providedIn: 'root' })
export class ReportService {
  private url = `${BASE}/reports`;
  constructor(private http: HttpClient) {}

  getTenderReport():   Observable<any> { return this.http.get(`${this.url}/tenders`); }
  getBidReport():      Observable<any> { return this.http.get(`${this.url}/bids`); }
  getContractReport(): Observable<any> { return this.http.get(`${this.url}/contracts`); }
}

// ---- Contact Service ----
@Injectable({ providedIn: 'root' })
export class ContactService {
  private url = `${BASE}/contact`;
  constructor(private http: HttpClient) {}

  getAll():          Observable<ContactMessage[]> { return this.http.get<ContactMessage[]>(this.url); }
  submit(data: any): Observable<string>           { return this.http.post(this.url, data, { responseType: 'text' }); }
  delete(id: number):Observable<string>           { return this.http.delete(`${this.url}/${id}`, { responseType: 'text' }); }
}

// ---- About Service ----
@Injectable({ providedIn: 'root' })
export class AboutService {
  private url = `${BASE}/about`;
  constructor(private http: HttpClient) {}

  getAll():                        Observable<AboutContent[]> { return this.http.get<AboutContent[]>(this.url); }
  create(data: any):               Observable<AboutContent>   { return this.http.post<AboutContent>(this.url, data); }
  update(id: number, data: any):   Observable<AboutContent>   { return this.http.put<AboutContent>(`${this.url}/${id}`, data); }
}
