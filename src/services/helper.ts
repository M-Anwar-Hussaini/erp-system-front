// @ts-nocheck
// this function convert farsi number to english 
  const   faToEn = (value = "") => value.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
  export default faToEn;