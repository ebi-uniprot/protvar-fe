import DefaultPageLayout from '../../layout/DefaultPageLayout'
import SearchPage from "./SearchPage";
import React, {useEffect} from "react";
import {appConfig} from '../../../config'

const HomePageContent = () => {

  useEffect(() => {
    document.title = `Home | ${appConfig.title}`;
  }, []);

  return (
    <>
      <SearchPage/>

    </>
  )
}

export const HomePage = () => (
  <DefaultPageLayout content={<HomePageContent />} />
)
export default HomePage
