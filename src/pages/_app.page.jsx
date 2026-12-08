/* eslint-disable react/jsx-props-no-spreading */
import '@src/styles/portfolio.scss';
import Navbar from '@src/components/dom/navbar/Index';
import Footer from '@src/components/dom/Footer';
import CustomHead from '@src/components/dom/CustomHead';

export default function App({ Component, pageProps, router }) {
  return (
    <>
      <CustomHead title={pageProps.title} description={pageProps.description} />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main" key={router.asPath.split('#')[0]}>
        <Component {...pageProps} />
      </main>
      <Footer />
    </>
  );
}
