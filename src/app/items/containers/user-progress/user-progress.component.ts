import { Component, computed, input } from '@angular/core';
import { ScoreRingComponent } from 'src/app/ui-components/score-ring/score-ring.component';
import { Progress } from '../group-progress-grid/group-progress-grid.types';

@Component({
  selector: 'alg-user-progress',
  templateUrl: './user-progress.component.html',
  styleUrl: './user-progress.component.scss',
  imports: [ ScoreRingComponent ]
})
export class UserProgressComponent {

  userProgress = input.required<Progress>();

  protected readonly state = computed((): 'success' | 'in-progress' | 'no-score' | 'not-started' => {
    const progress = this.userProgress();
    // Sub-group progress has no validated flag. A score of 100 is the success state.
    const validated = progress.type === 'user' && progress.validated;
    if (validated || progress.score === 100) return 'success';
    if (progress.score > 0) return 'in-progress';
    if (progress.score === 0 && progress.latestActivityAt !== null) return 'no-score';
    return 'not-started';
  });

}
