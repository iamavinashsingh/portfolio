import Hero from "../components/home/Hero";
import MarqueeRibbon from "../components/ui/MarqueeRibbon";
import ProjectList from "../components/home/ProjectList";
import Skills from "../components/home/Skills";
import Timeline from "../components/home/Timeline";
import About from "../components/home/About";

const Home = () => {
  return (
    <>
      <Hero />
      <MarqueeRibbon />
      <ProjectList />
      <Skills />
      <Timeline />
      <About />
    </>
  );
};

export default Home;
