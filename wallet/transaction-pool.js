const Transaction = require('./transaction') ;

class TransactionPool {
    constructor () {
        this.transactionMap = {} ;
    }

    // build a transaction (wether valid or not)
    setTransaction(transaction) {
        this.transactionMap[transaction.id] = transaction ;
    }

    // check wether a transaction with sender: inputAddress 
    existingTransaction({ inputAddress }) {
        // only get value(also dict)
        const transactions = Object.values(this.transactionMap) ;
        
        return transactions.find(transaction => transaction.input.address === inputAddress ) ;
    }

    //for initial sync transaction pool
    setMap(transactionMap){
        this.transactionMap = transactionMap ;
    }

    // find all valid transactions in transaction pool
    validTransactions() {
        return Object.values(this.transactionMap).filter((transaction) => {
            Transaction.validTransaction(transaction)
        })
    }


    // after packing transactions onto ourselve chain, we need to clear them in mempool
    clearBlokchainTransaction({ chain }) {
        for (let i=1; i<chain.length; i++ ){
            const block = chain[i] ;

            for (let transaction of block.data){
                if (this.transactionMap[transaction.id]){
                    delete this.transactionMap[transaction.id] ;
                }
            }
        }
    }
}

module.exports = TransactionPool ;