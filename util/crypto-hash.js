
const crypto = require('crypto') ;

const cryptoHash = (...inputs) => {
    /**
     * convert a grounp of inputs into "hex"(16進制) hash string
     * caution: return a hex form string
     */
    const hash = crypto.createHash('sha256') ;
    hash.update(inputs.sort().join(' ')) ;
    return  hash.digest('hex') ;

} ;

module.exports = cryptoHash ;