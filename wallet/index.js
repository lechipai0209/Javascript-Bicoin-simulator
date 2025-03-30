const { STARTING_BALANCE } = require('../config') ;
const { ec } = require('../util') ;
const cryptoHash = require('../util/crypto-hash') ;

class Wallet {
    constructor() {
        this.balance = STARTING_BALANCE ;

        this.keyPair = ec.genKeyPair() ;
        this.publicKey = this.keyPair.getPublic().encode('hex') ;
    }

    sign(data) {
        //istead of make a this.privateKey, just directly 
        //return sign up result is more secure.
        
        return this.keyPair.sign(cryptoHash(data)) ;
    }

     
} ; 

module.exports = Wallet ;