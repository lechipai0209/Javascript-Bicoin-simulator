const Block = require('./block') ;
const cryptoHash = require('./crypto-hash') ;

class Blockchain {
    constructor(){
        this.chain = [Block.genesis()] ;
        this.lastBlockIndex = 0 ;
    }

    addBlock({data}) {
        const newBlock = Block.mineBlock({
            lastBlock: this.chain[this.lastBlockIndex], 
            data,
        })
    
        this.chain.push(newBlock) ;
        this.lastBlockIndex = this.chain.length - 1 ;
    }

    static isValidChain(chain) {
        if (JSON.stringify(chain[0]) !== JSON.stringify (Block.genesis())) return false ;
         
        for (let i=1; i<chain.length; i++) {
            const actualLastHash = chain[i-1].hash ;
            const { timestamp, lastHash, hash, data, difficulty, nonce } = chain[i] ;
            
            if (lastHash !== actualLastHash)  return false ;

            const validHash = cryptoHash(timestamp, lastHash, data, difficulty, nonce) ;

            if (hash !==  validHash) return false ;
        }
          
        return true ;
    }

    replaceChain(chain) {
        if(chain.length <= this.chain.length) {
            console.error('the incoming chain must be longer') ;
            return ;
        }
        if(!Blockchain.isValidChain(chain)) {
            console.error('the chain must be  valid') ;
            return ;
        }

        console.log('replacing the chain with', chain) ;
        this.chain = chain ;
    }


}

module.exports = Blockchain ;