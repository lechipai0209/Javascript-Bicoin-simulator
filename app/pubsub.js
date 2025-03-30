const redis = require('redis') ;


const CHANNELS = {
    TEST: 'TEST',
    BLOCKCHAIN: 'BLOCKCHAIN'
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
    constructor({blockchain}) {
        this.blockchain = blockchain ;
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
    handleMessage(message, channel) {
        console.log(`Message received. Channel: ${channel}. Message: ${message}.`);
        const parsedMessage = JSON.parse(message) ;
        if (channel === CHANNELS.BLOCKCHAIN) {
            this.blockchain.replaceChain(parsedMessage) ;
        } 
        // we have aleady defined the logical checks in replaceChain
        // if the incoming chain is incorrect, it will be rejected
    }

    async subscribeToChannels() {
        for (let channel of Object.values(CHANNELS)) {
            
            // 【for .. of ..】 and 【for .. in ..】 are different
            // the latter is used to get the both value and index

            console.log(`Subscribing to channel ${channel}`) ;
            await this.subscriber.subscribe(channel, (message, channel) => 
                this.handleMessage(message, channel)
            ) ;
        }
    }


    async publish({channel, message}) {
        console.log(`Publishing to channel ${channel}. Message: ${JSON.parse(message)}`) ;
        await this.subscriber.unsubscribe(channel) ;
        await this.publisher.publish(channel, message) ;
        await this.subscriber.subscribe(channel, (message, channel) =>{
            this.handleMessage(message, channel)
        }) ;
    }

    broadcastChain() {
        this.publish({
            channel: CHANNELS.BLOCKCHAIN, 
            message: JSON.stringify(this.blockchain.chain)
        })
    } ;

}

const test = async () => {
    const Blockchain = require('../blockchain') ;
    const blockchain = new Blockchain() ;
    const pubsub = new PubSub({blockchain}) ;
    pubsub.broadcastChain() ;
}

// test() ;

module.exports = PubSub ;



