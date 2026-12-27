// Module durations are written in English in the curriculum, such as "Week 1 to 2".
export const weekLabel = (duration: string, lang: 'en' | 'sq') =>
  lang === 'sq' ? duration.replace('Week', 'Java').replace(' to ', '–') : duration;
