// The first four roster positions are featured. Blank slots stay editable, even between two artists.
export const initialArtists = [
  {name:'vxyn.', spotify:'https://open.spotify.com/artist/4sjaH3q7F9UGiAo2SpvZmj'},
  {name:'Local81', spotify:'https://open.spotify.com/artist/09Z6imxKg9oDlFsWEbwgYE'},
  {name:'DJ ALVXREZ', spotify:'https://open.spotify.com/artist/6xlfsbMqMNxjGyhDNmImCE'}
];
export const artistLink = /^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?artist\/[A-Za-z0-9]{22}\/?(?:[?#].*)?$/i;
export function artistSlots(roster) {
  const source=Array.isArray(roster)&&roster.length ? roster : initialArtists;
  return Array.from({length:Math.max(4,source.length)},(_,index)=>{
    const a=source[index]||{};
    return {name:String(a.name||'').trim(),listeners:Number.isSafeInteger(a.listeners)&&a.listeners>=0?a.listeners:null,
      bio:String(a.bio||'').trim(),spotify:artistLink.test(a.spotify)?a.spotify:'',
      photo:/^https:\/\//i.test(a.photo||'')?a.photo:''};
  });
}
