import { Body, Controller, Param, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthUser } from '../../common/types/auth-user.type';
import { AssignDriverDto } from './dto/assign-driver.dto';
import { ReadyPickupDto } from './dto/ready-pickup.dto';
import { FulfillmentService } from './fulfillment.service';

@UseGuards(JwtAuthGuard)
@Controller('fulfillment')
export class FulfillmentController {
  constructor(private readonly fulfillmentService: FulfillmentService) {}

  @Patch('delivery/:orderId/assign-driver')
  assignDriver(
    @CurrentUser() user: AuthUser,
    @Param('orderId') orderId: string,
    @Body() dto: AssignDriverDto,
  ) {
    return this.fulfillmentService.assignDriver(user.sub, orderId, dto);
  }

  @Patch('delivery/:orderId/dispatch')
  markDispatched(@CurrentUser() user: AuthUser, @Param('orderId') orderId: string) {
    return this.fulfillmentService.markDispatched(user.sub, orderId);
  }

  @Patch('delivery/:orderId/deliver')
  markDelivered(@CurrentUser() user: AuthUser, @Param('orderId') orderId: string) {
    return this.fulfillmentService.markDelivered(user.sub, orderId);
  }

  @Patch('pickup/:orderId/ready')
  markReadyForPickup(
    @CurrentUser() user: AuthUser,
    @Param('orderId') orderId: string,
    @Body() dto: ReadyPickupDto,
  ) {
    return this.fulfillmentService.markReadyForPickup(user.sub, orderId, dto);
  }

  @Patch('pickup/:orderId/confirm')
  confirmPickup(@CurrentUser() user: AuthUser, @Param('orderId') orderId: string) {
    return this.fulfillmentService.confirmPickup(user.sub, orderId);
  }
}
