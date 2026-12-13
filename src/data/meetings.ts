// Single source of truth for where and when UAV ND meets.
// The lab is Fitzpatrick A54; meetings use Fitzpatrick B19 because it has more room.

export const LAB_ROOM = 'Fitzpatrick Hall of Engineering, A54';
export const MEETING_ROOM = 'Fitzpatrick Hall, B19';

export const MEETINGS = [
  { day: 'Mon', team: 'Software Systems', time: '5:30–7:30 PM' },
  { day: 'Mon', team: 'Electronic Systems', time: '6:30–8:30 PM' },
  { day: 'Tue', team: 'Vehicle Systems', time: '6:30–8:30 PM' },
  { day: 'Wed', team: 'General Meeting', time: '7:00–9:00 PM' },
];

export const MEETING_SCHEDULE = MEETINGS.map((m) => `${m.day}: ${m.team} • ${m.time}`);

export const meetingFor = (team: string) => {
  const m = MEETINGS.find((entry) => entry.team === team);
  return m ? `${m.day} ${m.time} · ${MEETING_ROOM}` : '';
};

export const MEETING_SUMMARY = `Mon–Wed evenings · ${MEETING_ROOM}`;

export const NEWCOMER_LINE = `New? Come to the Wednesday General Meeting, 7:00 PM, ${MEETING_ROOM}.`;
