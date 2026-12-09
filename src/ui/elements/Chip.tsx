import React, { ButtonHTMLAttributes, FC } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;  // for toggle chips (filters): shown highlighted and announced as pressed
};

/** Small pill button: filter options, "Show more", suggestions. */
export const Chip: FC<Props> = ({ selected, className, type = 'button', ...rest }) =>
  <button type={type} className={className ? `chip ${className}` : 'chip'} aria-pressed={selected} {...rest} />;

export default Chip;
