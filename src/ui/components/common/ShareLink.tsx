import {
  EmailLegacyIcon as EmailIcon,
  EmailShareButton,
  FacebookLegacyIcon as FacebookIcon,
  FacebookShareButton,
  LinkedinLegacyIcon as LinkedinIcon,
  LinkedinShareButton,
  XShareButton,
  XLegacyIcon as XIcon
} from "react-share"
import React, {useContext} from "react";
import {APP_URL, AppContext} from "../../App";
import {useLocation, useSearchParams} from "react-router";
import { Icon } from '../../elements/Icon';
import { buttonClass } from '../../elements/Button';
import { buildAnnotationParam, parseAnnotationKey, setAnnotationParam } from '../../pages/result/annotationUrl';

interface ShareLinkProps {
  shareUrl: string,
  title: string
}

/*
enum ShareType {
  Link, Download, Annotation
}
*/

export const ShareLink = (props: {url: string, linkText?: string, disabled?: boolean, className?: string}) => {
  const state = useContext(AppContext)
  return <button type="button" className={props.className ?? buttonClass({ icon: true, size: 'sm' })} title="Copy a link to share"
            disabled={props.disabled}
            onClick={() => {
          navigator.clipboard?.writeText(props.url).catch(() => {});   // the panel shows the link anyway
          state.updateState("drawer", <ShareContent shareUrl={props.url} title={``} />)
        }}><Icon name="share" />{props.linkText && ` ${props.linkText}`}</button>
}

export const ShareAnnotationIcon = (props: {annotation: string, withText?: boolean}) => {
  const state = useContext(AppContext)
  const location = useLocation();
  let [searchParams,] = useSearchParams();

  return <button title="Share Annotation" onClick={() => {
    // the short URL form (?ann=fun, str-2…), not the internal row key
    const parsed = parseAnnotationKey(props.annotation);
    if (parsed) setAnnotationParam(searchParams, buildAnnotationParam(parsed.type, parsed.rowNumber, true));
    const shareUrl = `${APP_URL}${location.pathname}?${searchParams.toString()}`
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    state.updateState("drawer", <ShareContent shareUrl={shareUrl} title={``} />)
  }} className={props.withText ? 'annotation-share' : buttonClass({ icon: true, size: 'sm' })}><Icon name="share" />{props.withText && ' Share'}</button>
}

const ShareContent = (props: ShareLinkProps) => {
  return <>
    <h5>Share Link</h5>
    <p>
      URL copied to clipboard
      <br/>
      <code>
      {props.shareUrl}
    </code>
    </p>
    <p>Share on<br/>
      <EmailShareButton url={props.shareUrl}
                        subject={props.title}>
        <EmailIcon size={28} round/>
      </EmailShareButton> <XShareButton
        url={props.shareUrl}
        text={props.title}>
        <XIcon size={28} round/>
      </XShareButton> <FacebookShareButton url={props.shareUrl}>
        <FacebookIcon size={28} round/>
      </FacebookShareButton> <LinkedinShareButton url={props.shareUrl}>
        <LinkedinIcon size={28} round/>
      </LinkedinShareButton>
    </p>
  </>

}