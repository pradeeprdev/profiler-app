"use client";

import Image from 'next/image';
import HeroImage from './assets/Hero.png';
import { aboutItems, totalProjects } from './Data/data'; // Adjust path as per your project



const About = ({data}:{data:any}) => {
    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = '/Pradeep_Rawat_Resume.pdf';
        link.download = 'Pradeep_Rawat_Resume.pdf';
        link.click();
    };
  return (
    <div className='flex pt-28 p-5' id='About'>
        <div className='hidden md:block' style={{maxWidth: '70rem'}}>
            <Image src={HeroImage} alt="Hero Image" className='object-cover w-full h-full'/>
        </div>
        <div className=''>
            <div className='relative text-center md:text-start'>
                <p className='text-6xl font-bold'>About</p>
                <p className='absolute top-5 text-8xl opacity-15 font-bold left-12 md:left-0'>About</p>
            </div>
            <p className='text-gray-400 py-5'>Eager to leverage technical skills and problem-solving abilities to contribute to innovative projects in a fast-paced environment.</p>
            <div className='flex py-5'>
                <ul className='font-bold space-y-4'>
                {aboutItems.map((item, index) => (
                    <li key={index}>{item.name}:</li>
                ))}
                </ul>
                <ul className='text-gray-400 pl-5 space-y-4'>
                {/* {aboutItems.map((item, index) => ( */}
                    <li>{data.user.name}</li>
                    <li>{data.user.address}</li>
                    <li>{data.user.email}</li>
                    <li>{data.user.phone}</li>
                {/* ))} */}
                </ul>
            </div>
            <p className='text-xl py-4'><span className='primary-color'>{totalProjects}</span> Project complete</p>
            <div onClick={handleDownload} className='text-xs tracking-widest button primary-button text-black w-fit'>DOWNLOAD CV</div>
        </div>
    </div>
  )
}

export default About