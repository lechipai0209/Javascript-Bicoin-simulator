const uuid = require('uuid/v1') ; // v1 is timestamp-based
const { verifySignature } = require('../util') ;
const { REWARD_INPUT, MINING_REWARD } = require('../config') ;

class Transaction {
    constructor( {senderWallet, recipient, amount, outputMap, input } ){
        /**
         * senderWallet: sender's wallet(is a Wallet class)
         * recipient: recipient's public key(just a string)
         * amount: transaction amount
         */
        this.id = uuid() ;
        this.outputMap = outputMap ||  this.createOutputMap({senderWallet, recipient, amount}) ;
        this.input = input || this.createInput({ senderWallet, outputMap: this.outputMap }) ;
        /**
         * here is special:
         * first create output, then create input
         * the reason is that input need to know the output
         */
    }

    createOutputMap({ senderWallet, recipient, amount}){
        const outputMap = {} ;
        outputMap[recipient] = amount ; // increment
        outputMap[senderWallet.publicKey] = senderWallet.balance - amount ; // balance 
        return outputMap ;
        // have little confused about this funtion
        // self record is balance but another is amount
    }

    createInput({ senderWallet, outputMap }) {

        return {
            timestamp: Date.now(),
            amount: senderWallet.balance, 
            // amount is wallet's total amount
            // (這邊要在確認，一般來說，一個wallet會有多筆utxo不是用帳戶餘額的形式)
            address: senderWallet.publicKey,
            signature: senderWallet.sign(outputMap) 
        } ;
    }

    // this test part I skipped
    // mutiple recipients condition
    update( {senderWallet, recipient, amount} ) {
        if (amount > this.outputMap[senderWallet.publicKey]) {
            throw new Error('Amount exceeds balance') 
        }

        // indicate "recipient" not loop go through whole outputMap
        if(!this.outputMap[recipient]){
            this.outputMap[recipient] = amount ;
        } else {
            this.outputMap[recipient] += amount ;
        }

        this.outputMap[senderWallet.publicKey] -= amount ;
        this.input = this.createInput({ senderWallet, outputMap: this.outputMap }) ;
    }

    static validTransaction(transaction) {
        const {input: {address, amount, signature}, outputMap} = transaction ;

        const outputTotal = Object.values(outputMap)
        .reduce((total, outputAmount) => total + outputAmount) ;

        if(outputTotal !== amount){
            console.log(`Invalid transaction from ${address}`) ;
            return false ;
        }
        
        if (!verifySignature({publicKey: address, data: outputMap, signature} )){
            console.log(`Invalid transaction from ${address}`) ;
            return false ;
        }
        return true ;
    }

    // the way to create reward is to establish another transaction for miner
    // so just return a new transaction (senderwallet, recipient, amount are unnecessary)
    static rewardTransaction ({ minerWallet }){
        return new this({
            input: REWARD_INPUT,
            outputMap: {[minerWallet.publicKey]: MINING_REWARD}
       }) ;
    } 
}

module.exports = Transaction ;

