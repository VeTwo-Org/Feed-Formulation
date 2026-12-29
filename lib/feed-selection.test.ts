//==========================================================================================//
//  Feed Selection — Unit Tests                                                             //
//  Pure, client-side tests for feed add/remove/duplicate logic.                            //
//  No React DOM, solver, or server-only datasets are imported.                             //
//==========================================================================================//

import { describe, expect, it } from 'vitest';

import {
  addFeedToDraft,
  isFeedAlreadySelected,
  removeFeedFromDraft,
  type DraftFeed,
} from './validation';

//==========================================================================================//
//  Fixtures                                                                                //
//==========================================================================================//

const alfalfa: DraftFeed = {
  id: 1,
  feedId: 'alfalfa_hay_early_bloom',
  name: 'Alfalfa Hay, Early Bloom',
};
const oats: DraftFeed = { id: 2, feedId: 'oats_grain', name: 'Oats Grain' };
const limestone: DraftFeed = { id: 3, feedId: 'limestone', name: 'Limestone' };

//==========================================================================================//
//  isFeedAlreadySelected                                                                   //
//==========================================================================================//

describe('isFeedAlreadySelected', () => {
  it('returns false for an empty draft', () => {
    expect(isFeedAlreadySelected([], 'alfalfa_hay_early_bloom')).toBe(false);
  });

  it('returns true when the feed ID is already selected', () => {
    expect(isFeedAlreadySelected([alfalfa], 'alfalfa_hay_early_bloom')).toBe(true);
    expect(isFeedAlreadySelected([alfalfa, oats], 'oats_grain')).toBe(true);
  });

  it('returns false when the feed ID is not selected', () => {
    expect(isFeedAlreadySelected([alfalfa], 'oats_grain')).toBe(false);
    expect(isFeedAlreadySelected([alfalfa, oats], 'limestone')).toBe(false);
  });

  it('matches by feed ID, not by name (two IDs can share a display name)', () => {
    const duplicateName = { id: 9, feedId: 'alfalfa_copy', name: 'Alfalfa Hay, Early Bloom' };
    expect(isFeedAlreadySelected([alfalfa, duplicateName], 'alfalfa_copy')).toBe(true);
    expect(isFeedAlreadySelected([alfalfa, duplicateName], 'alfalfa_hay_early_bloom')).toBe(true);
    expect(isFeedAlreadySelected([duplicateName], 'alfalfa_hay_early_bloom')).toBe(false);
  });
});

//==========================================================================================//
//  addFeedToDraft                                                                          //
//==========================================================================================//

describe('addFeedToDraft', () => {
  it('adds a feed to an empty draft and returns the next id', () => {
    const result = addFeedToDraft([], 'oats_grain', 'Oats Grain', 1);
    expect(result).not.toBeNull();
    expect(result!.draftFeeds).toEqual([{ id: 1, feedId: 'oats_grain', name: 'Oats Grain' }]);
    expect(result!.nextId).toBe(2);
  });

  it('appends a feed to a non-empty draft preserving existing items', () => {
    const result = addFeedToDraft([alfalfa], 'oats_grain', 'Oats Grain', 3);
    expect(result).not.toBeNull();
    expect(result!.draftFeeds).toEqual([
      alfalfa,
      { id: 3, feedId: 'oats_grain', name: 'Oats Grain' },
    ]);
    expect(result!.nextId).toBe(4);
  });

  it('uses the fallback name (feed ID) when no display name is provided', () => {
    const result = addFeedToDraft([], 'limestone', 'Limestone', 10);
    expect(result!.draftFeeds[0].name).toBe('Limestone');
  });

  it('returns null for a duplicate feed ID (does not add or mutate)', () => {
    const before = [alfalfa];
    const result = addFeedToDraft(before, 'alfalfa_hay_early_bloom', 'Alfalfa Hay, Early Bloom', 2);
    expect(result).toBeNull();
    expect(before).toEqual([alfalfa]); // input not mutated
  });

  it('does not mutate the input draft array', () => {
    const before = [alfalfa, oats];
    addFeedToDraft(before, 'limestone', 'Limestone', 3);
    expect(before).toEqual([alfalfa, oats]);
  });
});

//==========================================================================================//
//  removeFeedFromDraft                                                                     //
//==========================================================================================//

describe('removeFeedFromDraft', () => {
  it('removes a feed by its internal draft id', () => {
    const result = removeFeedFromDraft([alfalfa, oats, limestone], 2);
    expect(result).toEqual([alfalfa, limestone]);
  });

  it('removes the first item', () => {
    const result = removeFeedFromDraft([alfalfa, oats], 1);
    expect(result).toEqual([oats]);
  });

  it('removes the last item', () => {
    const result = removeFeedFromDraft([alfalfa, oats], 2);
    expect(result).toEqual([alfalfa]);
  });

  it('returns an empty array when removing the only item', () => {
    const result = removeFeedFromDraft([alfalfa], 1);
    expect(result).toEqual([]);
  });

  it('returns the same array unchanged when the id is not found', () => {
    const result = removeFeedFromDraft([alfalfa, oats], 99);
    expect(result).toEqual([alfalfa, oats]);
  });

  it('does not mutate the input draft array', () => {
    const before = [alfalfa, oats];
    removeFeedFromDraft(before, 1);
    expect(before).toEqual([alfalfa, oats]);
  });
});

//==========================================================================================//
//  Combined add + remove scenario                                                          //
//==========================================================================================//

describe('feed selection lifecycle', () => {
  it('adds then removes a feed, returning to an empty draft', () => {
    let draft: DraftFeed[] = [];
    let nextId = 1;

    const add1 = addFeedToDraft(draft, 'alfalfa_hay_early_bloom', 'Alfalfa Hay', nextId)!;
    draft = add1.draftFeeds;
    nextId = add1.nextId;

    const add2 = addFeedToDraft(draft, 'oats_grain', 'Oats Grain', nextId)!;
    draft = add2.draftFeeds;
    nextId = add2.nextId;

    expect(draft).toHaveLength(2);
    expect(nextId).toBe(3);

    draft = removeFeedFromDraft(draft, 1);
    expect(draft).toEqual([{ id: 2, feedId: 'oats_grain', name: 'Oats Grain' }]);

    draft = removeFeedFromDraft(draft, 2);
    expect(draft).toEqual([]);
  });

  it('prevents re-adding a feed that is still in the draft', () => {
    let draft: DraftFeed[] = [];
    let nextId = 1;

    const add1 = addFeedToDraft(draft, 'alfalfa_hay_early_bloom', 'Alfalfa Hay', nextId)!;
    draft = add1.draftFeeds;
    nextId = add1.nextId;

    expect(isFeedAlreadySelected(draft, 'alfalfa_hay_early_bloom')).toBe(true);
    expect(addFeedToDraft(draft, 'alfalfa_hay_early_bloom', 'Alfalfa Hay', nextId)).toBeNull();
    expect(draft).toHaveLength(1);
  });

  it('allows re-adding a feed after it has been removed', () => {
    let draft: DraftFeed[] = [];
    let nextId = 1;

    const add1 = addFeedToDraft(draft, 'alfalfa_hay_early_bloom', 'Alfalfa Hay', nextId)!;
    draft = add1.draftFeeds;
    nextId = add1.nextId;

    draft = removeFeedFromDraft(draft, 1);
    expect(draft).toHaveLength(0);

    const add2 = addFeedToDraft(draft, 'alfalfa_hay_early_bloom', 'Alfalfa Hay', nextId)!;
    expect(add2.draftFeeds).toHaveLength(1);
    expect(add2.nextId).toBe(3); // nextId was not reused
  });
});
