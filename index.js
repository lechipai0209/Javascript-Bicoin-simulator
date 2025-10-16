const express= require('express') ;
const Blockchain = require('./blockchain') ;
const PubSub = require('./app/pubsub') ;
const request = require('request') ;
const TransactionPool = require('./wallet/transaction-pool')
const Wallet = require('./wallet') ;

const app = express() ;
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const blockchain= new Blockchain() ;
const transactionPool = new TransactionPool() ;
const pubsub = new PubSub({ blockchain, transactionPool }) ;
const wallet = new Wallet() ;

const DEFAULT_PORT = 3000 ;
const ROOT_NODE_ADDRESS = `http://localhost:${DEFAULT_PORT}` ;

app.get('/healthcheck', (req, res) => {
    return res.send("hello world") ; 
}) ;

app.get('/api/blocks', (req, res) => {
    return res.json(blockchain.chain) ;
}) ;

app.post('/api/mine', (req, res) => {
    const { data } = req.body ;

    blockchain.addBlock( { data } ) ;
    pubsub.broadcastChain() ;

    res.redirect('/api/blocks') ;

})

app.post('/api/transact', (req, res) => {
    const { amount, recipient } = req.body ;

    // check wether a transaction with sender: wallet
    let transaction = transactionPool
        .existingTransaction({ inputAddress: wallet.publicKey}) ;
    try{
        if(transaction) {
            transaction.update({ senderWallet: wallet, recipient, amount})
        }else{
            transaction = wallet.createTransaction({recipient, amount}) ;
        }
    }catch(error){
        return res.json({type: "error", messag: error.message }) ;
    }

    transactionPool.setTransaction(transaction)  ;

    pubsub.broadcastTransation(transaction) ;

    return res.json({type: "sucess", transaction}) ;
})

app.get('/api/transaction-pool-map', (req, res) => {
    res.json(transactionPool.transactionMap)
})


const syncWithRootState = () => {
    request({ url: `${ ROOT_NODE_ADDRESS}/api/blocks` }, (error, response, body) => {
        console.log(error, response, body) ;
        if(!error && response.statusCode === 200) {
            const rootChain = JSON.parse(body) ;

            console.log('replace chain on a sync with', rootChain) ;
            blockchain.replaceChain(rootChain) ;
        }
        
    })

    request({ url: `${ ROOT_NODE_ADDRESS}/api/transaction-pool-map`}, ( error, response, body ) => {
        if (!error && response === 200){
            const rootTransactionPoolMap = JSON.parse(body) ;

            console.log('replacing the transaction pool map onn a sync with', rootTransactionPoolMap) ;
            transactionPool.setMap(rootTransactionPoolMap) ;
        }
    })
}



let PEER_PORT ;

if(process.env.GENERATE_PEER_PORT === 'true') {
    PEER_PORT = DEFAULT_PORT + Math.ceil(Math.random()* 1000) ;
}

const PORT = PEER_PORT || DEFAULT_PORT ;
app.listen(PORT, () => {
    console.log(`listening at localhost:${PORT}`) ;
    if(PORT !== DEFAULT_PORT) syncWithRootState() ;
}) ;

