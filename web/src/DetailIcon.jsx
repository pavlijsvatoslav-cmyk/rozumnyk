import React from 'react';

const shapes={
 progress:'M4 20V14H7V20ZM11 20V9H14V20ZM18 20V4H21V20Z',
 day:'M8 3V7M16 3V7M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5ZM3 10H21M9 15L11 17L15 13',
 cube:'M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22',
 cup:'M6 3H18V8Q18 15 12 15Q6 15 6 8ZM5 5H2Q2 12 8 12M19 5H22Q22 12 16 12M12 15V20M8 21H16',
 lock:'M7 10V7A5 5 0 0 1 17 7V10M6 10H18Q20 10 20 12V19Q20 21 18 21H6Q4 21 4 19V12Q4 10 6 10ZM12 14V17',
 open:'M4 12A8 8 0 1 1 20 12A8 8 0 1 1 4 12ZM11 9L14 12L11 15',
 done:'M4 12L10 18L20 6',
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6ZM12 6V20',
 stack:'M12 2L22 7L12 12L2 7ZM2 12L12 17L22 12M2 17L12 22L22 17',
 arrow:'M5 19L19 5M6 5H19V18',
 right:'M3 12H21M13 4L21 12L13 20'
};
export default function DetailIcon({name}){
 return <svg className="detail-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <path d={shapes[name]} fill="none" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round"/>
 </svg>
}
