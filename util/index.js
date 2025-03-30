const crytoHash = require('../util/crypto-hash') ;
const EC = require('elliptic').ec ;

const ec = new EC('secp256k1') ;

const verifySignature = ({ publicKey, data, signature}) => {
    const keyFromPublic = ec.keyFromPublic(publicKey, 'hex') ;

    /**取得public key 之後，還要做一堆事拿到public key 的x、y
    * 並不是拿到pub key 就可以直接運算，所以可以透過這個method 輕鬆處理
    * 這些步驟
    * 
    * */

    return keyFromPublic.verify(crytoHash(data), signature) ;
    /**
     * encryption : signature = en(privateKey, hash(data))
     * decryption : hash(data) = de(publicKey, signature)
     * keyFromPublic.vertify(預期要有的樣子，要被解碼的簽章)
     */

} ;


module.exports = { ec, verifySignature } ; 