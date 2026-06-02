import FeatureDetailsOne from "../components/features/tour-details"
import SEO from "../components/SEO"
import Wrapper from "../layouts/Wrapper"

const TourDetailsOneMain = () => {
   return (
      <Wrapper>
         <SEO pageTitle={'Package Details'} />
         <FeatureDetailsOne />
      </Wrapper>
   )
}

export default TourDetailsOneMain
