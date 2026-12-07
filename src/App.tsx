import type { Channel, Materials as MaterialsData, Videos as VideosData, Schedule as ScheduleData } from './data/types';
import { useData } from './data/useData';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Materials from './components/Materials';
import HowTo from './components/HowTo';
import Videos from './components/Videos';
import Playlists from './components/Playlists';
import About from './components/About';
import Footer from './components/Footer';
import { NextExams, Schedule } from './components/Schedule';

export default function App() {
  const channel = useData<Channel>('channel');
  const materials = useData<MaterialsData>('materials');
  const videos = useData<VideosData>('videos');
  const schedule = useData<ScheduleData>('schedule');
  return <>
    <a className="skip-link" href="#main">본문으로 건너뛰기</a>
    <Nav />
    <Hero channel={channel.data} error={channel.error} />
    <main id="main" className="wrap" tabIndex={-1}>
      <NextExams data={schedule.data} error={schedule.error} />
      <Materials data={materials.data} error={materials.error} />
      <Videos data={videos.data} channel={channel.data} error={videos.error} />
      <Playlists channel={channel.data} error={channel.error} />
      <Schedule data={schedule.data} error={schedule.error} />
      <HowTo />
      <About channel={channel.data} error={channel.error} />
    </main>
    <Footer />
  </>;
}
