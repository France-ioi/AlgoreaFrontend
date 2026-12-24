import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APPCONFIG } from 'src/app/config';
import { TaskToken } from './task-token.service';
import { TaskScore, TaskScoreToken } from '../api/types';
import { AnswerToken } from './answer-token.service';
import { ActionResponse, successData } from 'src/app/data-access/action-response';
import { map } from 'rxjs/operators';
import { z } from 'zod';
import { itemTypeSchema } from '../models/item-type';
import { decodeSnakeCase } from 'src/app/utils/operators/decode';

const unlockedItemSchema = z.object({
  itemId: z.string(),
  languageTag: z.string(),
  title: z.string().nullable(),
  type: itemTypeSchema,
});

const saveGradeResultSchema = z.object({
  validated: z.boolean(),
  unlockedItems: z.array(unlockedItemSchema),
});

type SaveGradeResult = z.infer<typeof saveGradeResultSchema>;
type SaveGradeUnlockedItem = SaveGradeResult['unlockedItems'][number];
/** Dialog rows from save-grade always include type; notification fetches may omit it when GET /items/:id fails. */
export type UnlockedItems = Array<Omit<SaveGradeUnlockedItem, 'type'> & { type?: SaveGradeUnlockedItem['type'] }>;

@Injectable({
  providedIn: 'root',
})
export class GradeService {
  private http = inject(HttpClient);
  private config = inject(APPCONFIG);

  save(
    taskToken: TaskToken,
    answerToken?: AnswerToken,
    score?: TaskScore,
    scoreToken?: TaskScoreToken,
    displaysUnlocks = false,
  ): Observable<SaveGradeResult> {
    return this.http.post<ActionResponse<unknown>>(`${this.config.apiUrl}/items/save-grade`, {
      task_token: taskToken,
      answer_token: answerToken,
      score,
      score_token: scoreToken,
      displays_unlocks: displaysUnlocks,
    }).pipe(
      map(successData),
      decodeSnakeCase(saveGradeResultSchema),
    );
  }

}
