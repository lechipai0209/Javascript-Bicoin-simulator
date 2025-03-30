const uuid = require('uuid/v1') ; // v1 is timestamp-based

class Transaction {
    constructor( {senderWallet, recipient, amount} ){
        /**
         * senderWallet: sender's wallet(is a Wallet class)
         * recipient: recipient's public key
         * amount: transaction amount
         */
        this.id = uuid() ;
        this.outputMap = this.createOutputMap({senderWallet, recipient, amount}) ;

        

    }

    createOutputMap({ senderWallet, recipient, amount}){
        const outputMap = {} ;
        outputMap[recipient] = amount ;
        outputMap[senderWallet.publicKey] = senderWallet.balance - amount ;
        return outputMap ;
    }
}

module.exports = Transaction ;