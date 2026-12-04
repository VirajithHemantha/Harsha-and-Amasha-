// Single source of truth for the couple's details.
// The invitation, footer and the /admin message generator all read from here.
export const WEDDING = {
  groomName: 'Harsha',
  brideName: 'Amasha',
  dateLabel: 'January 20, 2027',
  groomParents: ['Mr. Sumanasiri Vidanage', 'Mrs. Vijitha Malani'],
  brideParents: ['Mr. Ranjith Satharasinghe', 'Mrs. Anoma Perera'],
  venueName: 'Grand Monarch',
  venueHall: 'Tuscany Hall',
  venueCity: 'Thalawathugoda',
  rsvpBy: '31st December 2026',
  // Google Apps Script Web App URL (RSVP + Wishes → Google Sheet)
  scriptUrl: 'https://script.google.com/macros/s/AKfycbwS-9u5XfA-k9pvAZwoHvccWEXvSuxXhKxLkA9O3gjSHHFrJSh-fbkP5ToqeH-Xj0FAiQ/exec',
} as const;
