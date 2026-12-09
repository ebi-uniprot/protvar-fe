import DefaultPageLayout from "../layout/DefaultPageLayout";
import { useEffect } from "react";
import {CONTACT_FORM_URL} from "../../constants/ExternalUrls";
import { Icon } from '../elements/Icon';
import {appConfig} from '../../config'

function ContactPageContent() {
  useEffect(() => {
    document.title = `Contact | ${appConfig.title}`;
  }, []);

  return (
    <div className="container">
      <h1 className="page-header">Contact us</h1>

      <div className="contact-intro">
        <div className="contact-intro-text">
          <p>Use the form below to send us feedback, report an issue, or ask a question about ProtVar.</p>
          <p className="contact-alt">
            <Icon name="envelope" />
            Prefer email?&nbsp;<a href="mailto:protvar@ebi.ac.uk">protvar@ebi.ac.uk</a>
          </p>
        </div>
      </div>

      <div className="contact-form-wrapper">
        <iframe
          src={CONTACT_FORM_URL}
          height="970"
          title="Contact us"
        >
          Loading…
        </iframe>
      </div>
    </div>
  );
}

function ContactPage() {
  return <DefaultPageLayout content={<ContactPageContent />} />;
}

export default ContactPage;
