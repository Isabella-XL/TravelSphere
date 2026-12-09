
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DestinationInsight {
  destination: string;
  overview: string;
  highlights: string[];
  culturalFacts: string[];
  explorationTips: string[];
}

@Injectable({
  providedIn: 'root'
})
export class DestinationInsightService {
  private http = inject(HttpClient);

  private apiUrl = 'https://travelsphere-api-2o2l.onrender.com/api/insights';

  getInsights(destination: string): Observable<DestinationInsight> {
    const params = new HttpParams().set('destination', destination);

    return this.http.get<DestinationInsight>(this.apiUrl, { params });
  }
}
