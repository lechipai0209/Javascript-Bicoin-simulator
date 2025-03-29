const redis = require('redis') ;


const CHANNELS = {
    TEST: 'TEST',
    BLOCKCHAIN: 'BLOCKCHAIN'
} ;

class PubSub {
    constructor() {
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
    
    }

    async subscribeToChannels() {
        for (let channel of Object.values(CHANNELS)) {
            console.log(`Subscribing to channels ${channel}`) ;
                await this.subscriber.subscribe(channel, (message, channel) => {
                console.log(`Message received. Channel: ${channel}. Message: ${message}.`);
            })
        }
    }

    async publish(channel, message) {
        console.log(`Publishing to channel ${channel}. Message: ${message}`) ;
        await this.publisher.publish(channel, message) ;
    }

}

const a = async () => {
    const pubsub = new PubSub() ;
    await pubsub.subscribeToChannels() ;
    pubsub.publish(CHANNELS.BLOCKCHAIN, 'hello') ;
}

a() ;
module.exports = PubSub ;



