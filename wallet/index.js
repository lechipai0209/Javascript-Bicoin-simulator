const { STARTING_BALANCE } = require('../config') ;
const { ec, cryptoHash } = require('../util') ;
const Transaction = require('./transaction') ;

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

    // this test part I skipped
    createTransaction({recipient, amount}) {
        if(amount > this.balance) {
            throw new Error('Amount exceeds balance') ;
        }
        return new Transaction({ senderWallet: this, recipient, amount }) ;
    }
} ; 

module.exports = Wallet ;