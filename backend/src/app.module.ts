import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { TransactionsModule } from './transactions/transactions.module';
import { CategoriesModule } from './categories/categories.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { LoggingMiddleware } from './common/middleware/logging.middleware';

@Module({
  imports: [DatabaseModule, TransactionsModule, CategoriesModule, DashboardModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  // T137: Configure logging middleware
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggingMiddleware).forRoutes('*');
  }
}
