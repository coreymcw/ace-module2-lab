/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'
import { ProductModel } from '../models/product'
import { BasketModel } from '../models/basket'
import { UserModel } from '../models/user'
import * as challengeUtils from '../lib/challengeUtils'

import * as utils from '../lib/utils'
import * as security from '../lib/insecurity'
import { challenges } from '../data/datacache'

export function retrieveBasket () {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id
      const user = security.authenticatedUsers.from(req)

      let userBid = user?.bid
      if (user && !userBid) {
        if (user.data?.id) {
          const userBasket = await BasketModel.findOne({ where: { UserId: user.data.id } })
          if (userBasket) {
            userBid = userBasket.id
          }
        } else if (user.data?.email) {
          const userObj = await UserModel.findOne({ where: { email: user.data.email } })
          if (userObj) {
            const userBasket = await BasketModel.findOne({ where: { UserId: userObj.id } })
            if (userBasket) {
              userBid = userBasket.id
            }
          }
        }
      }

      /* jshint eqeqeq:false */
      challengeUtils.solveIf(challenges.basketAccessChallenge, () => {
        return user && id && id !== 'undefined' && id !== 'null' && id !== 'NaN' && userBid && userBid != parseInt(id, 10) // eslint-disable-line eqeqeq
      })

      if (user && userBid && id && id !== 'undefined' && id !== 'null' && id !== 'NaN' && userBid != parseInt(id, 10)) { // eslint-disable-line eqeqeq
        res.status(401).json({ error: 'You are not allowed to access this basket.' })
        return
      }

      const basket = await BasketModel.findOne({ where: { id }, include: [{ model: ProductModel, paranoid: false, as: 'Products' }] })
      if (((basket?.Products) != null) && basket.Products.length > 0) {
        for (let i = 0; i < basket.Products.length; i++) {
          basket.Products[i].name = req.__(basket.Products[i].name)
        }
      }

      res.json(utils.queryResultToJson(basket))
    } catch (error) {
      next(error)
    }
  }
}
