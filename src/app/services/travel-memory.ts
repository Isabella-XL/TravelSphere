import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TravelMemory {
  id: number;
  placeName: string;
  latitude: number;
  longitude: number;
  memoryText: string;
    photoPath?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class TravelMemoryService {

  private apiUrl = 'https://travelsphere-api-2o2l.onrender.com/api/travelmemories';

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

uploadPhoto(
  id: number,
  file: File
): Observable<{ photoPath: string }> {
  const formData = new FormData();
  formData.append('file', file);

  return this.http.post<{ photoPath: string }>(
    `${this.apiUrl}/${id}/photo`,
    formData
  );
}

}