// @ts-nocheck
"use client"
// @ts-nocheck
import React from 'react'
import List from './components/list'
import Card from './components/cards'
import Header from './components/header'

const Project_profile = () => {
    

    return (
        
        <div>
            <Header />
            <div className='p-4'>
                <Card />
                
                <List /> 
            </div>
        </div>
    )
}

export default Project_profile;