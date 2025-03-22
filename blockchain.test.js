const Blockchain = require('./blockchain') ;
const Block = require('./block') ;
const cryptoHash = require('./crypto-hash') ;

describe('Blockchain', () => {
    
    let blockchain, newChain, orginalChain ;

    beforeEach(() => {
        blockchain = new Blockchain() ;
        orginalChain = blockchain.chain ;
        newChain = new Blockchain() ;
    }) ;

    it('contain a `chain` Array instance', () => {
        expect(blockchain.chain instanceof Array).toBe(true) ;
    }) ;

    it('start with a genesis block', () => {
        expect(blockchain.chain[0]).toEqual(Block.genesis()) ;
    }) ;

    it('add a new block to the chain', () => {
        const newData = 'foo bar' ;
        blockchain.addBlock({data: newData}) ;
        
        expect(blockchain.chain[blockchain.lastBlockIndex].data).toBe(newData) ;
    }) ;

    describe('isValidChain()', () => {
        
        describe('when the chain does not start with the genesis block', () => {
            it('returns false', () => {
                blockchain.chain[0] = { data: 'fake-genesis'} ;

                expect(Blockchain.isValidChain(blockchain.chain)).toBe(false) ;
            }) ;
        })

        describe('when the chain starts with the genesis block and has multiple blocks', () => {

            beforeEach(() => {
                blockchain.addBlock({data: 'Bears'}) ;
                blockchain.addBlock({data: 'Beets'}) ;
                blockchain.addBlock({data: 'Battlestart Galactica'}) ;
            } )

            describe('and a lastHash reference has changed', () => {
                it('returns false', () => {

                    blockchain.chain[2].lastHash = 'broken-lastHash' ;

                    expect(Blockchain.isValidChain(blockchain.chain)).toBe(false) ;
                }) ;
            })
        
            describe('and the chain contains a block with an invalid filed', () => {
                it('returns false', () => {

                    blockchain.chain[2].data = 'broken-data' ;
                    
                    expect(Blockchain.isValidChain(blockchain.chain)).toBe(false) ;
                }) ;
            })

            describe('and the chain contains a block with a jumped difficulty', () => {
                it('return false', () => {
                    const lastBlock = blockchain.chain[blockchain.lastBlockIndex] ;
                    const lastHash = lastBlock.hash ;
                    const timestamp = Date.now() ;
                    const nonce = 0 ;
                    const data = [] ;
                    const difficulty = lastBlock.difficulty + 3 ;
                    const hash = cryptoHash(timestamp, lastHash, difficulty, nonce, data) ;
                    const badBlock = new Block({lastHash, timestamp, nonce, hash, difficulty, data}) ;
                    blockchain.chain.push(badBlock) ;
                    expect(Blockchain.isValidChain(blockchain.chain)).toBe(false) ;
                })
            })

            describe('and the cahin does not contain any invalid blocks', () => {
                it('returns ture', () => {

                    expect(Blockchain.isValidChain(blockchain.chain)).toBe(true) ;
                }) ;
            })
        })
    }) ;

    describe('replaceChain()', () => {
        let errorMock, logMock ;
        
        beforeEach(() => {
            errorMock = jest.fn() ;
            logMock = jest.fn() ;

            global.console.error = errorMock ;
            global.console.log = logMock ;
        })


        describe('when the cahin is not longer', () => {

            beforeEach(() => {
                newChain.chain[0] = { new: 'chain' } ;

                blockchain.replaceChain(newChain.chain) ;
            }) ;

            it('does not replace the chain', () => {  
                expect(blockchain.chain).toEqual(orginalChain) ;
            })

            it('logs an error', () => {
                expect(errorMock).toHaveBeenCalled() ;
            })

            
        }) ;

        describe('when the chain is longer', () => {


            
            beforeEach(() => {
                newChain.addBlock({data: 'Bears'}) ;
                newChain.addBlock({data: 'Beets'}) ;
                newChain.addBlock({data: 'Battlestart Galactica'}) ;
            })
            
            describe('and the chain is invalid', () => {

                beforeEach(() => {
                    newChain.chain[2].hash = 'some-fake-hash' ;
    
                    blockchain.replaceChain(newChain.chain) ;

                }) ;

                it('does not replace the chain', () => {
                    expect(blockchain.chain).toEqual(orginalChain) ;
                }) ;

                it('logs an error', () => {
                    expect(errorMock).toHaveBeenCalled() ;
                })
            })

            describe('and the chain is valid', () => {

                beforeEach(() => {
                    blockchain.replaceChain(newChain.chain) ;
                })

                it('replaces the chain', () => {
                    expect(blockchain.chain).toEqual(newChain.chain) ;
                })

                it('logs about the chain replacement', () => {
                    expect(logMock).toHaveBeenCalled() ;
                })

            })
        })
    })
}) ; 