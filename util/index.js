const crypto = require('crypto') ;
const EC = require('elliptic').ec ;

const ec = new EC('secp256k1') ;

const verifySignature = ({ publicKey, data, signature}) => {
    const keyFromPublic = ec.keyFromPublic(publicKey, 'hex') ;

    /**取得public key 之後，還要做一堆事拿到public key 的x、y
    * 並不是拿到pub key 就可以直接運算，所以可以透過這個method 輕鬆處理
    * 這些步驟
    * 
    * */

    return keyFromPublic.verify(cryptoHash(data), signature) ;
    /**
     * encryption : signature = en(privateKey, hash(data))
     * decryption : hash(data) = de(publicKey, signature)
     * keyFromPublic.vertify(要被解碼的簽章預期要有的樣子, 要被解碼的簽章)
     */

} ;



const cryptoHash = (...inputs) => {
    /**
     * convert a grounp of inputs into "hex"(16進制) hash string
     * caution: return a hex form string
     * 
     * 這邊要考慮，如果其中一個input是object(不是string的話呢?)
     * 所以我們這邊做.map(input => JSON.stringify(input))這樣的字串化
     * 如果他這邊本來就是字串當然沒差；如果是object的話直接幫阿轉成字串
     */
    const hash = crypto.createHash('sha256') ;
    hash.update(inputs.map(input => JSON.stringify(input)).sort().join(' ')) ;
    return  hash.digest('hex') ;
    // return forma 是 hex，不是 binary!!

} ;


module.exports = { ec, verifySignature, cryptoHash } ; 