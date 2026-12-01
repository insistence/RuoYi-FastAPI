const req = require.context('../../assets/icons/svg', false, /\.svg$/)

const re = /\.\/(.*)\.svg/

const icons = req.keys().map((i) => {
  return i.replace(re, '$1')
})

export default icons
