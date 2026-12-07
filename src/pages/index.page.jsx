/* eslint-disable react/jsx-props-no-spreading */
import profile from '@src/constants/profile';
import Home from '@src/pages/components/home/Index';
import About from '@src/pages/components/about/Index';
import Stats from '@src/pages/components/stats/Index';
import Quote from '@src/pages/components/quote/Index';
import Experience from '@src/pages/components/experience/Index';
import Credentials from '@src/pages/components/credentials/Index';
import CustomHead from '@src/components/dom/CustomHead';

const seo = {
  title: `${profile.name} | Developer Portfolio`,
  description: profile.description,
  keywords: [profile.name, 'Computer Science', 'Developer', 'Portfolio'],
};

function Page() {
  return (
    <>
      <CustomHead {...seo} />
      <Home />
      <About />
      <Stats />
      <Quote />
      <Experience />
      <Credentials />
    </>
  );
}

export default Page;
