import { HttpClient, HttpParams } from '@angular/common/http';
import { APPCONFIG } from '../config';
import { inject } from '@angular/core';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { decodeSnakeCase } from '../utils/operators/decode';
import { z } from 'zod';
import { AttemptView, withAttemptViewParam } from '../items/models/attempt-view';

@Injectable({
  providedIn: 'root'
})
export class ProgressCSVService {
  private http = inject(HttpClient);
  private config = inject(APPCONFIG);

  getCSVData(
    groupId: string,
    type: 'group' | 'team' | 'user',
    parentItemIds: string[],
    attemptView?: AttemptView,
  ): Observable<string> {
    const params = withAttemptViewParam(new HttpParams().set('parent_item_ids', parentItemIds.join(',')), attemptView);
    return this.http
      .get(`${this.config.apiUrl}/groups/${ groupId }/${ type }-progress-csv`, {
        params: params,
        responseType: 'text',
      }).pipe(
        decodeSnakeCase(z.string()),
      );
  }
}
