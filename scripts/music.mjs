// Optional asset preparation. Source is the original 32 kHz sound file.
// Keep the countdown and first two transmissions, plus a 16-bar instrumental
// loop from the same recording. Put the splice away from the cymbal attack.
import { execFileSync } from 'node:child_process'
const input = 'Audio/rocketAudio.ogg'
const encode = (args,name) => execFileSync('ffmpeg',['-v','error','-y',...args,'-map_metadata','-1',
  '-id3v2_version','0','-ar','32000','-c:a','libmp3lame','-b:a','128k','art/'+name+'.mp3'])
encode(['-i',input,'-t','90.5','-af','afade=t=out:st=87.4:d=3.05'],'launch')
const length = 64*60/95, blend = .12
encode(['-ss',String(162.19-blend),'-t',String(length+blend),'-i',input,
  '-filter_complex','asplit=2[a][b];[a]atrim=start='+blend+',asetpts=PTS-STARTPTS[body];'+
    '[b]atrim=end='+blend+',asetpts=PTS-STARTPTS[tail];[body][tail]acrossfade=d='+blend],'instrumental')
