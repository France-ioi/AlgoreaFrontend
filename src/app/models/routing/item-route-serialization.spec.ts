import { UrlSegment } from '@angular/router';
import { isItemRouteError, parseItemUrlSegments } from './item-route-serialization';
import { newAttemptId } from './item-route';

describe('parseItemUrlSegments', () => {
  it('keeps parentAttemptId when the URL also has attemptId', () => {
    const segments = [
      new UrlSegment('a', {}),
      new UrlSegment('42', { p: '', a: '7', pa: '0' }),
    ];

    const parsed = parseItemUrlSegments(segments, {});
    expect(parsed).not.toBeNull();
    expect(parsed!.route).toEqual(jasmine.objectContaining({
      contentType: 'activity',
      id: '42',
      path: [],
      attemptId: '7',
      parentAttemptId: '0',
    }));
    expect(parsed!.page).toEqual([]);
  });

  it('keeps a best-answer attempt off the navigation attempt', () => {
    const segments = [
      new UrlSegment('a', {}),
      new UrlSegment('210', {
        p: 'root', pa: '0', answerBest: '1', answerParticipantId: '55', answerAttemptId: '7',
      }),
    ];

    const parsed = parseItemUrlSegments(segments, {});
    expect(parsed).not.toBeNull();
    expect(parsed!.route).toEqual(jasmine.objectContaining({
      id: '210',
      path: [ 'root' ],
      parentAttemptId: '0',
      attemptId: undefined,
      answer: { best: { id: '55', attemptId: '7' } },
    }));
  });

  it('parses a best answer with no attempt limit', () => {
    const segments = [
      new UrlSegment('a', {}),
      new UrlSegment('210', { p: 'root', pa: '0', answerBest: '1', answerParticipantId: '55' }),
    ];

    const parsed = parseItemUrlSegments(segments, {});
    expect(parsed).not.toBeNull();
    expect(parsed!.route).toEqual(jasmine.objectContaining({
      path: [ 'root' ],
      parentAttemptId: '0',
      answer: { best: { id: '55' } },
    }));
  });

  it('parses a URL with only parentAttemptId', () => {
    const segments = [
      new UrlSegment('a', {}),
      new UrlSegment('42', { p: '1', pa: '0' }),
    ];

    const parsed = parseItemUrlSegments(segments, {});
    expect(parsed).not.toBeNull();
    expect(parsed!.route).toEqual(jasmine.objectContaining({
      contentType: 'activity',
      id: '42',
      path: [ '1' ],
      parentAttemptId: '0',
    }));
    expect(parsed!.page).toEqual([]);
  });

  it('accepts a=new together with a parent attempt', () => {
    const segments = [
      new UrlSegment('a', {}),
      new UrlSegment('42', { p: '1', a: newAttemptId, pa: '0' }),
    ];

    const parsed = parseItemUrlSegments(segments, {});
    expect(parsed).not.toBeNull();
    expect(parsed!.route).toEqual(jasmine.objectContaining({
      attemptId: newAttemptId,
      parentAttemptId: '0',
      path: [ '1' ],
    }));
  });

  it('treats a=new without a parent attempt as a route error', () => {
    const segments = [
      new UrlSegment('a', {}),
      new UrlSegment('42', { p: '1', a: newAttemptId }),
    ];

    const parsed = parseItemUrlSegments(segments, {});
    expect(parsed).not.toBeNull();
    expect(isItemRouteError(parsed!.route)).toBeTrue();
    if (isItemRouteError(parsed!.route)) {
      expect(parsed!.route.path).toEqual([ '1' ]);
      expect(parsed!.route.attemptId).toBeUndefined();
    }
  });
});
