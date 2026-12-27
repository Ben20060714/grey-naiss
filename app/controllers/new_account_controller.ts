import User from '#models/user'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'

export default class NewAccountController {
  async dashboard({ inertia }: HttpContext) {
    const users = await User.query()
      .select(['id', 'fullName', 'email', 'poste', 'etablissement', 'role', 'validate'])
      .orderBy('fullName', 'asc')

    return inertia.render('dashboard', {
      users: users.map((user) => ({
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        poste: user.poste,
        etablissement: user.etablissement,
        role: user.role,
        validate: user.validate,
      })),
    })
  }

  async create({ inertia }: HttpContext) {
    return inertia.render('auth/signup', {})
  }

  async store({ request, response, auth }: HttpContext) {
    const { fullName, poste, etablissement, email, password } =
      await request.validateUsing(signupValidator)
    const user = await User.create({
      fullName,
      poste,
      etablissement,
      email,
      password,
      role: 'employé',
      validate: false,
    })

    await auth.use('web').login(user)
    response.redirect().toRoute('dashboard')
  }
}
