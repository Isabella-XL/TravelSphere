
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UnsplashPhoto {
  id: string;
  description: string | null;
  altDescription: string | null;
  imageUrl: string;
  photographerName: string;
  photographerUsername: string;
  photographerProfileUrl: string;
  photoPageUrl: string;
}

@Injectable({
  providedIn: 'root'
})
export class PhotoService {
  private http = inject(HttpClient);

  private apiUrl = 'https://travelsphere-api-2o2l.onrender.com/api/photos/search';

  searchPhotos(query: string): Observable<UnsplashPhoto[]> {
    const params = new HttpParams().set('query', query);

    return this.http.get<UnsplashPhoto[]>(this.apiUrl, { params });
  }
}
