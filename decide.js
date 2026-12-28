(function (root) {
  'use strict';

  var RESULTS = {
    replace: ['Plan for tear-off or replacement', 'Damage is too widespread to coat over. Get the deck and structure checked, then compare a full replacement with a tear-off and new roof system.'],
    inspect: ['Get it inspected before you choose', 'At least one answer that decides the outcome is unknown. Settle these first, then run the checklist again.'],
    maintain: ['Maintain it for now', 'Nothing here calls for a new surface yet. Keep drains clear, check the roof on a schedule and after hail, and keep records.'],
    repair: ['Repair the problem areas', 'The rest of the roof still has life left, so fix the damaged spots rather than coat the whole roof.'],
    recoat: ['A recoat is likely to fit', 'The old coating is worn but still attached, and the roof under it can be made ready.'],
    restore: ['Restoration is likely to fit', 'The roof is worn, but its base can be saved: repair what failed, then seal the whole roof with a new coating or foam layer.']
  };

  // Questions that apply to this roof type and still need an answer.
  function missing(a) {
    var need = ['type', 'deck', 'wet', 'leaks', 'surface', 'coating'];
    if (a.type === 'metal') need.push('rust');
    if (a.type === 'low') need.push('drain');
    return need.filter(function (k) { return !a[k]; });
  }

  function decide(a) {
    if (missing(a).length) return null;
    var metal = a.type === 'metal', rust = metal ? a.rust : 'none', ponds = !metal && a.drain === 'ponds';
    var todo = [], key;

    if (a.deck === 'wide' || a.wet === 'much' || rust === 'many') key = 'replace';
    else if (a.deck === 'unsure' || a.wet === 'unsure' || rust === 'unsure') key = 'inspect';
    else if (a.surface === 'good' && a.leaks !== 'many' && a.coating !== 'peeling') {
      key = a.leaks === 'none' && a.wet === 'dry' && a.deck === 'sound' && rust === 'none' && !ponds ? 'maintain' : 'repair';
    } else key = a.coating === 'bonded' ? 'recoat' : 'restore';

    if (key === 'inspect') {
      if (a.deck === 'unsure') todo.push(metal ? 'Have the panels, purlins and framing checked for damage and sagging.' : 'Have the deck checked for soft, sagging, rusted or rotted areas.');
      if (a.wet === 'unsure') todo.push('Get a moisture check. An infrared scan finds suspect areas, and core cuts confirm them.');
      if (rust === 'unsure') todo.push('Look at the panels from inside the building for rust, stains and points of daylight.');
    }
    if (key === 'replace') {
      todo.push('Ask for a moisture check that maps how much of the roof is wet or damaged.');
      todo.push('Ask whether sound sections can stay, and what the local code allows.');
    }
    if (key === 'repair' || key === 'recoat' || key === 'restore') {
      if (a.deck === 'local') todo.push(metal ? 'Repair the damaged panels or framing.' : 'Repair the damaged deck areas.');
      if (a.wet === 'some') todo.push('Cut out the wet material and rebuild those areas. Do not cover them.');
      if (rust === 'surface') todo.push('Remove loose rust and prime the steel.');
      if (rust === 'some') todo.push('Repair or replace panels that have rusted through.');
      if (rust === 'under') todo.push('Repair or replace panels with rust on the underside. A coating on top does not reach it.');
      if (ponds) todo.push('Fix the low spots or drains, or use a system rated for ponding water on its data sheet.');
      if (a.leaks !== 'none') todo.push(metal ? 'Find and seal leaks at fasteners, laps, flashings and curbs.' : 'Find and repair leaks at seams, flashings and penetrations.');
    }
    if (key === 'recoat' || key === 'restore') {
      if (a.coating === 'peeling') todo.push('Remove the failed coating back to a sound surface, and find out why it failed.');
      if (a.coating === 'unsure') todo.push('Find out what coating is on the roof before choosing a new one.');
      todo.push('Run an adhesion test before the new coating goes on.');
    }
    return { key: key, title: RESULTS[key][0], why: RESULTS[key][1], todo: todo };
  }

  var api = { missing: missing, decide: decide };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RoofCheck = api;
})(this);
