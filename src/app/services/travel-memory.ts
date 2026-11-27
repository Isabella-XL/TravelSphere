import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TravelMemory {
  id: number;
  placeName: string;
  latitude: number;
  longitude: number;
  memoryText: string;
}

@Injectable({
  providedIn: 'root'
})
export class TravelMemoryService {

  private apiUrl = 'http://localhost:5243/api/travelmemories';

  constructor(private http: HttpClient) {}

  getMemories(): Observable<TravelMemory[]> {
    return this.http.get<TravelMemory[]>(this.apiUrl);
  }

  addMemory(memory: Omit<TravelMemory, 'id'>): Observable<TravelMemory> {
  return this.http.post<TravelMemory>(this.apiUrl, memory);
}

updateMemory(
  id: number,
  memory: Omit<TravelMemory, 'id'>
): Observable<TravelMemory> {
  return this.http.put<TravelMemory>(
    `${this.apiUrl}/${id}`,
    memory
  );
}

}