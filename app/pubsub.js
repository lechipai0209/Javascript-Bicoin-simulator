const redis = require('redis') ;


const CHANNELS = {
    TEST: 'TEST',
    BLOCKCHAIN: 'BLOCKCHAIN',
    TRANSACTION: 'TRANSACTION'
} ;

/**
 * all redis clients' behabiors are async now,
 * so might be little bit different from the tutorial
 * 
 * here is the logic : subscribeToChannels、publish are only
 * charge for info exchange
 * extra deal like stringify and parse and replaceChain are
 * done in handleMessage and broadcastChain
 * so is like  publish behav->broadcastChain and subscribe behav-> handleMessage
 * so in index.js, we only need to call broadcastChain and care about handleMessage
 * 
 */

class PubSub {
    constructor({blockchain, transactionPool}) {
        this.blockchain = blockchain ;
        this.transactionPool = transactionPool ;

        const redisHost = '127.0.0.1';  
        const redisPort = 6379; 
        this.publisher = redis.createClient({ url: `redis://${redisHost}:${redisPort}` }) ; 
        this.subscriber = redis.createClient({ url: `redis://${redisHost}:${redisPort}` }) ; 
        this.init() ;
        console.log("PubSub initialized") ;
    
    }

    async init() {
        await this.publisher.connect() ;
        await this.subscriber.connect() ;

        this.publisher.on('error', (err) => console.error('Publisher Error:', err));
        this.subscriber.on('error', (err) => console.error('Subscriber Error:', err));
        
        await this.subscribeToChannels() ;
    }
    


    async subscribeToChannels() {
        for (let channel of Object.values(CHANNELS)) {
            
            // 【for .. of ..】 and 【for .. in ..】 are different
            // 【for .. of ..】 walks through by value(only for array not dict)
            // 【for .. in ..】 walks through by key(suitable for array and dict)

            console.log(`Subscribing to channel ${channel}`) ;
            await this.subscriber.subscribe(channel, (message, channel) => 
                this.handleMessage(message, channel)
        ) ;
    }
}
// subscriber three steps: 1.create client 2. connnect 3. continue to listen

    handleMessage(message, channel) {
        console.log(`Message received. Channel: ${channel}. Message: ${message}.`);
        const parsedMessage = JSON.parse(message) ;
        switch(channel) {
            case CHANNELS.BLOCK :
                this.blockchain.replaceChain(parsedMessage) ;
                break ;
                // we have aleady defined the logical checks in replaceChain
                // if the incoming chain is incorrect, it will be rejected
            case CHANNELS.TRANSACTION :
                this.transactionPool.setTransaction(parsedMessage) ;
                break ;
            default: 
                return ;
        }
    } ;


    broadcastChain() {
        this.publish({
            channel: CHANNELS.BLOCKCHAIN, 
            message: JSON.stringify(this.blockchain.chain)
        })
    } ;

    async publish({channel, message}) {
        console.log(`Publishing to channel ${channel}. Message: ${JSON.parse(message)}`) ;
        await this.subscriber.unsubscribe(channel) ;
        await this.publisher.publish(channel, message) ;
        await this.subscriber.subscribe(channel, (message, channel) =>{
            this.handleMessage(message, channel)
        }) ;
        // to prevent sending message to itself
    } ;

    broadcastTransation(transaction) {
        this.publish({
            channel: CHANNELS.TRANSACTION,
            message: JSON.stringify(transaction)
        })
    }
}


// test function

const test = async () => {
    const Blockchain = require('../blockchain') ;
    const blockchain = new Blockchain() ;
    const pubsub = new PubSub({blockchain}) ;
    pubsub.broadcastChain() ;
}

if(require.main === module){
    test() ;
}else{
    module.exports = PubSub ;
}




