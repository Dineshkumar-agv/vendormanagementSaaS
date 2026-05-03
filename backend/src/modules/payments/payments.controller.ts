import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthUser } from '../../common/types/auth-user.type';
import { AddPaymentDto } from './dto/add-payment.dto';
import { PaymentsService } from './payments.service';

@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post(':orderId')
  addPayment(
    @CurrentUser() user: AuthUser,
    @Param('orderId') orderId: string,
    @Body() dto: AddPaymentDto,
  ) {
    return this.paymentsService.addPayment(user.sub, orderId, dto);
  }

  @Get('outstanding/all')
  getOutstanding(@CurrentUser() user: AuthUser) {
    return this.paymentsService.getOutstanding(user.sub);
  }

  @Get(':orderId/history')
  getHistory(@CurrentUser() user: AuthUser, @Param('orderId') orderId: string) {
    return this.paymentsService.getPaymentHistory(user.sub, orderId);
  }
}
