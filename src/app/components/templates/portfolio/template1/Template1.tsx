
import About from "./About";
import Contact from "./Contact";
import Footer from "./Footer";
import Header from "./Header";
import Hero from "./Hero";
import Highlights from "./Hightlights";
import Projects from "./Projects";
import Resume from "./Resume";
import Services from "./Services";
import Skills from "./Skills";
import './styles/style.css';


type Template1Props = {
  data: any;
};
export default function Template1({ data }: Template1Props) {
//   const { username } = params;

  return (
    // <div className="min-h-screen flex items-center justify-center text-3xl font-bold">
    //   Hello, {username.charAt(0).toUpperCase() + username.slice(1)}! This is Your Portfolio
    // </div>
    <div className="bg-black text-white">
      <div className="flex justify-center">
        <div className="" style={{ maxWidth: '70rem' }}>
          <Header data={data}/>
          <Hero data={data}/>
          <About data={data}/>
          <Resume data={data}/>  
          <Services />
          <Skills data={data}/>
          <Projects data={data}/>
        </div>
      </div>
        <Highlights />
      <div className="flex justify-center">
        <div className="" style={{ maxWidth: '70rem' }}>
          <Contact />
          <Footer />
        </div>
      </div>
    </div>
  );
}